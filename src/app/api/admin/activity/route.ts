import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireSessionUser } from "@/features/auth/session";
import { loginActivityService } from "@/features/auth/login-activity.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { ForbiddenError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";

export async function GET() {
  const requestId = crypto.randomUUID();

  try {
    const user = await requireSessionUser();
    if (user.role !== "SUPER_ADMIN") {
      throw new ForbiddenError(
        "Riwayat aktivitas login hanya dapat diakses oleh Admin Utama."
      );
    }

    const { items, summary } = await loginActivityService.list();

    return NextResponse.json(
      { items, summary },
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

export async function DELETE(request: Request) {
  const requestId = crypto.randomUUID();

  try {
    assertSameOrigin(request);
    const user = await requireSessionUser();
    if (user.role !== "SUPER_ADMIN") {
      throw new ForbiddenError(
        "Hanya Admin Utama yang dapat membersihkan riwayat aktivitas login."
      );
    }

    await loginActivityService.clear();

    logger.info("Riwayat aktivitas login dibersihkan", {
      requestId,
      userId: user.id,
      role: user.role,
    });

    return NextResponse.json({
      message: "Seluruh riwayat aktivitas login berhasil dibersihkan.",
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}
