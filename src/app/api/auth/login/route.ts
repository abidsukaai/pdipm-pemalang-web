import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { parseLoginInput } from "@/features/auth/auth.dto";
import { authService } from "@/features/auth/auth.service";
import { setSessionCookie } from "@/features/auth/session";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { RateLimitError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import {
  checkRateLimitPersistent,
  getClientIp,
  resetRateLimitPersistent,
} from "@/shared/lib/rate-limit";
import { getDefaultRouteForRole, getRoleMeta } from "@/shared/lib/rbac";

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    assertSameOrigin(request);

    const body = await request.json().catch(() => null);
    const credentials = parseLoginInput(body);
    const normalizedIdentifier = credentials.email.trim().toLowerCase();

    const ip = getClientIp(request);

    // 1. Batasi percobaan menyeluruh per IP (cegah password spraying lintas akun)
    const ipRateKey = `login:ip:${ip}`;
    const ipLimit = await checkRateLimitPersistent(ipRateKey, {
      maxAttempts: 20,
      windowMs: 15 * 60 * 1000,
    });

    if (!ipLimit.allowed) {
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
    return handleRouteError(error, requestId);
  }
}
