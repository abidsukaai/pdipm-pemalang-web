import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { parseLoginInput } from "@/features/auth/auth.dto";
import { authService } from "@/features/auth/auth.service";
import { loginActivityService } from "@/features/auth/login-activity.service";
import { setSessionCookie } from "@/features/auth/session";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import {
  ForbiddenError,
  RateLimitError,
  UnauthorizedError,
} from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import { prisma } from "@/shared/lib/prisma";
import {
  checkRateLimitPersistent,
  getClientIp,
  resetRateLimitPersistent,
} from "@/shared/lib/rate-limit";
import { getDefaultRouteForRole, getRoleMeta } from "@/shared/lib/rbac";

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();
  const ip = getClientIp(request);
  const userAgent = request.headers.get("user-agent");
  let normalizedIdentifier = "";

  try {
    assertSameOrigin(request);

    const body = await request.json().catch(() => null);
    const credentials = parseLoginInput(body);
    normalizedIdentifier = credentials.email.trim().toLowerCase();

    // 1. Batasi percobaan menyeluruh per IP (cegah password spraying lintas akun)
    const ipRateKey = `login:ip:${ip}`;
    const ipLimit = await checkRateLimitPersistent(ipRateKey, {
      maxAttempts: 20,
      windowMs: 15 * 60 * 1000,
    });

    if (!ipLimit.allowed) {
      await loginActivityService.record({
        status: "FAILED",
        identifier: normalizedIdentifier,
        reason: "Diblokir sementara (rate limit IP)",
        ipAddress: ip,
        userAgent,
      });

      throw new RateLimitError(
        ipLimit.retryAfterSec,
        `Terlalu banyak percobaan login dari perangkat ini. Silakan tunggu sekitar ${Math.ceil(
          ipLimit.retryAfterSec / 60
        )} menit sebelum mencoba lagi.`
      );
    }

    // 2. Batasi percobaan spesifik per IP + akun
    const accountRateKey = `login:${ip}:${normalizedIdentifier}`;
    const accountLimit = await checkRateLimitPersistent(accountRateKey, {
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!accountLimit.allowed) {
      await loginActivityService.record({
        status: "FAILED",
        identifier: normalizedIdentifier,
        reason: "Diblokir sementara (5x percobaan gagal)",
        ipAddress: ip,
        userAgent,
      });

      throw new RateLimitError(
        accountLimit.retryAfterSec,
        `Terlalu banyak percobaan login gagal. Silakan tunggu sekitar ${Math.ceil(
          accountLimit.retryAfterSec / 60
        )} menit sebelum mencoba lagi.`
      );
    }

    const { user, token } = await authService.authenticate({
      ...credentials,
      email: normalizedIdentifier,
    });

    // Reset counter akun jika login sukses
    await resetRateLimitPersistent(accountRateKey);
    await setSessionCookie(token);

    const roleMeta = getRoleMeta(user.role);
    const redirectTo = getDefaultRouteForRole(user.role);

    await loginActivityService.record({
      status: "SUCCESS",
      identifier: user.email,
      userId: user.id,
      userName: user.name,
      role: user.role,
      ipAddress: ip,
      userAgent,
    });

    logger.info("User login berhasil", {
      requestId,
      userId: user.id,
      role: user.role,
      redirectTo,
      duration_ms: Date.now() - startTime,
    });

    return NextResponse.json(
      {
        user,
        roleMeta,
        redirectTo,
        message: `Login berhasil sebagai ${roleMeta.label}.`,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    if (
      normalizedIdentifier &&
      (error instanceof UnauthorizedError || error instanceof ForbiddenError)
    ) {
      const matchedUser = await prisma.user
        .findFirst({
          where: {
            OR: [
              { email: normalizedIdentifier },
              { username: normalizedIdentifier },
            ],
          },
          select: { id: true, name: true, role: true, isActive: true },
        })
        .catch(() => null);

      const reason =
        error instanceof ForbiddenError
          ? "Akun sedang dinonaktifkan"
          : matchedUser
          ? "Kata sandi salah"
          : "Email atau username tidak ditemukan";

      await loginActivityService.record({
        status: "FAILED",
        identifier: normalizedIdentifier,
        userId: matchedUser?.id,
        userName: matchedUser?.name,
        role: matchedUser?.role,
        reason,
        ipAddress: ip,
        userAgent,
      });
    }

    return handleRouteError(error, requestId);
  }
}
