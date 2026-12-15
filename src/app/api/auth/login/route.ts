import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { parseLoginInput } from "@/features/auth/auth.dto";
import { authService } from "@/features/auth/auth.service";
import { setSessionCookie } from "@/features/auth/session";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { RateLimitError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import {
  checkRateLimit,
  getClientIp,
  resetRateLimit,
} from "@/shared/lib/rate-limit";
import { getDefaultRouteForRole, getRoleMeta } from "@/shared/lib/rbac";

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    assertSameOrigin(request);

    const body = await request.json().catch(() => null);
    const credentials = parseLoginInput(body);

    const ip = getClientIp(request);
    const rateKey = `login:${ip}:${credentials.email}`;
    const limit = checkRateLimit(rateKey, {
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!limit.allowed) {
      throw new RateLimitError(
        limit.retryAfterSec,
        `Terlalu banyak percobaan login gagal. Silakan tunggu sekitar ${Math.ceil(
          limit.retryAfterSec / 60
        )} menit sebelum mencoba lagi.`
      );
    }

    const { user, token } = await authService.authenticate(credentials);

    // Reset counter jika login sukses
    resetRateLimit(rateKey);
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

    return NextResponse.json({
      user,
      roleMeta,
      redirectTo,
      message: `Login berhasil sebagai ${roleMeta.label}.`,
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}