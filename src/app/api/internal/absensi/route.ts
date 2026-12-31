import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireSessionUser } from "@/features/auth/session";
import { contentAuditService } from "@/features/admin/content-audit.service";
import { meetingAttendanceService } from "@/features/meetings/meeting-attendance.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { ForbiddenError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import {
  canAccessMeetingAttendance,
  canViewMeetingAttendance,
} from "@/shared/lib/rbac";

export async function GET() {
  const requestId = crypto.randomUUID();

  try {
    const user = await requireSessionUser();
    if (!canViewMeetingAttendance(user.role)) {
      throw new ForbiddenError(
        "Data absensi rapat hanya dapat dilihat oleh Ketua Umum, Bidang Organisasi, dan Admin Utama."
      );
    }

    const [sessions, roster] = await Promise.all([
      meetingAttendanceService.listSessions(),
      meetingAttendanceService.getStructureRoster(),
    ]);

    return NextResponse.json(
      { data: sessions, roster },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}

export async function PUT(request: Request) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    assertSameOrigin(request);
    const user = await requireSessionUser();
    if (!canAccessMeetingAttendance(user.role)) {
      throw new ForbiddenError(
        "Anda tidak memiliki izin untuk mengubah data absensi rapat."
      );
    }

    const body = (await request.json().catch(() => null)) as {
      data?: unknown;
    } | null;

    const previousSessions = await meetingAttendanceService.listSessions();
    const saved = await meetingAttendanceService.saveSessions(
      body?.data,
      user.name
    );

    await contentAuditService.record({
      module: "absensi",
      previousData: previousSessions,
      nextData: saved,
      actor: {
        id: user.id,
        name: user.name,
        role: user.role,
      },
    });

    revalidatePath("/admin/absensi");
    revalidatePath("/admin");
    revalidatePath("/internal");
    revalidatePath("/ketum");

    logger.info("Data absensi rapat diperbarui", {
      requestId,
      userId: user.id,
      role: user.role,
      totalSessions: saved.length,
      duration_ms: Date.now() - startTime,
    });

    return NextResponse.json({
      data: saved,
      message: "Data absensi rapat berhasil disimpan.",
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}
