import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { loginActivityService } from "@/features/auth/login-activity.service";
import {
  clearSessionCookie,
  getCurrentSessionUser,
} from "@/features/auth/session";
import { handleRouteError } from "@/shared/lib/api-response";
import { logger } from "@/shared/lib/logger";
import { getClientIp } from "@/shared/lib/rate-limit";

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();

  try {
    const currentUser = await getCurrentSessionUser();
    await clearSessionCookie();

    if (currentUser) {
      await loginActivityService.record({
        status: "LOGOUT",
        identifier: currentUser.email,
        userId: currentUser.id,
        userName: currentUser.name,
        role: currentUser.role,
        reason: "Keluar sesi",
        ipAddress: getClientIp(request),
        userAgent: request.headers.get("user-agent"),
      });
    }

    logger.info("User logout", {
      requestId,
      userId: currentUser?.id ?? "anonymous",
      role: currentUser?.role ?? "anonymous",
    });

    return NextResponse.json({ message: "Berhasil keluar dari sesi." });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}
