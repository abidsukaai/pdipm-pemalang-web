import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  __ipmRateLimitStore?: Map<string, RateLimitBucket>;
};

const store =
  globalForRateLimit.__ipmRateLimitStore ?? new Map<string, RateLimitBucket>();

if (!globalForRateLimit.__ipmRateLimitStore) {
  globalForRateLimit.__ipmRateLimitStore = store;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

function pruneExpired(now: number) {
  if (store.size < 200) return;
  for (const [key, bucket] of store.entries()) {
    if (bucket.resetAt <= now) {
      store.delete(key);
    }
  }
}

function toPersistentKey(rawKey: string): string {
  const hash = crypto
    .createHash("sha256")
    .update(rawKey)
    .digest("hex")
    .slice(0, 32);
  return `rl:${hash}`;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

export function checkRateLimit(
  key: string,
  options: { maxAttempts?: number; windowMs?: number } = {}
): RateLimitResult {
  const maxAttempts = options.maxAttempts ?? 5;
  const windowMs = options.windowMs ?? 15 * 60 * 1000; // 15 menit
  const now = Date.now();

  pruneExpired(now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxAttempts - 1),
      retryAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= maxAttempts) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  store.set(key, existing);

  return {
    allowed: true,
    remaining: Math.max(0, maxAttempts - existing.count),
    retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}

/**
 * Rate limiter terdistribusi berbasis PostgreSQL (Supabase) untuk Vercel Serverless.
 * Fallback otomatis ke in-memory jika terjadi gangguan koneksi database sementara.
 */
export async function checkRateLimitPersistent(
  key: string,
  options: { maxAttempts?: number; windowMs?: number } = {}
): Promise<RateLimitResult> {
  const maxAttempts = options.maxAttempts ?? 5;
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const now = Date.now();
  const dbKey = toPersistentKey(key);

  try {
    const existingRow = await prisma.cmsSnapshot.findUnique({
      where: { key: dbKey },
    });

    const parsed = existingRow?.payload as Partial<RateLimitBucket> | null;
    const isValidBucket =
      parsed &&
      typeof parsed.count === "number" &&
      typeof parsed.resetAt === "number" &&
      parsed.resetAt > now;

    if (!isValidBucket) {
      const nextBucket: RateLimitBucket = { count: 1, resetAt: now + windowMs };
      await prisma.cmsSnapshot.upsert({
        where: { key: dbKey },
        update: {
          payload: nextBucket as unknown as Prisma.InputJsonValue,
        },
        create: {
          key: dbKey,
          payload: nextBucket as unknown as Prisma.InputJsonValue,
        },
      });

      // Pembersihan berkala entri rate-limit lama (> 1 jam)
      if (Math.random() < 0.05) {
        const cutoff = new Date(now - 60 * 60 * 1000);
        void prisma.cmsSnapshot
          .deleteMany({
            where: {
              key: { startsWith: "rl:" },
              updatedAt: { lt: cutoff },
            },
          })
          .catch(() => undefined);
      }

      return {
        allowed: true,
        remaining: Math.max(0, maxAttempts - 1),
        retryAfterSec: Math.ceil(windowMs / 1000),
      };
    }

    if (parsed.count! >= maxAttempts) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: Math.max(1, Math.ceil((parsed.resetAt! - now) / 1000)),
      };
    }

    const updatedBucket: RateLimitBucket = {
      count: parsed.count! + 1,
      resetAt: parsed.resetAt!,
    };

    await prisma.cmsSnapshot.update({
      where: { key: dbKey },
      data: {
        payload: updatedBucket as unknown as Prisma.InputJsonValue,
      },
    });

    return {
      allowed: true,
      remaining: Math.max(0, maxAttempts - updatedBucket.count),
      retryAfterSec: Math.max(1, Math.ceil((updatedBucket.resetAt - now) / 1000)),
    };
  } catch {
    return checkRateLimit(key, options);
  }
}

export async function resetRateLimitPersistent(key: string): Promise<void> {
  store.delete(key);
  const dbKey = toPersistentKey(key);
  try {
    await prisma.cmsSnapshot.deleteMany({ where: { key: dbKey } });
  } catch {
    // Abaikan jika gagal menghapus agar tidak menghalangi login sukses
  }
}
