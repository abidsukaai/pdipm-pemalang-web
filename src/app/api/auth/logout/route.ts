import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentAdmin } from "@/features/auth/session";
import { handleRouteError } from "@/shared/lib/api-response";
import { logger } from "@/shared/lib/logger";

export async function POST() {
  const requestId = crypto.randomUUID();

  try {
    const currentAdmin = await getCurrentAdmin();
    await clearSessionCookie();

    logger.info("Admin logout", {
      requestId,
      userId: currentAdmin?.id ?? "anonymous",
    });

    return NextResponse.json({ message: "Berhasil keluar dari sesi admin." });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}