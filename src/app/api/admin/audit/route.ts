import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireSessionUser } from "@/features/auth/session";
import { contentAuditService } from "@/features/admin/content-audit.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { ForbiddenError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";

export async function GET() {
  const requestId = crypto.randomUUID();

  try {
    const user = await requireSessionUser();
    if (user.role !== "SUPER_ADMIN") {
      throw new ForbiddenError(
        "Audit perubahan konten hanya dapat diakses oleh Admin Utama."
      );
    }

    const { items, summary } = await contentAuditService.list();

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
        "Hanya Admin Utama yang dapat membersihkan audit perubahan konten."
      );
    }

    await contentAuditService.clear();

    logger.info("Riwayat audit perubahan konten dibersihkan", {
      requestId,
      userId: user.id,
      role: user.role,
    });

    return NextResponse.json({
      message: "Seluruh riwayat audit perubahan konten berhasil dibersihkan.",
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}
