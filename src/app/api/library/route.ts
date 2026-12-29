import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireRole } from "@/features/auth/session";
import { contentService } from "@/features/admin/content.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { logger } from "@/shared/lib/logger";

const ALLOWED_LIBRARY_ROLES = ["SUPER_ADMIN", "BIDANG_PIP"] as const;

export async function GET() {
  const requestId = crypto.randomUUID();

  try {
    await requireRole(...ALLOWED_LIBRARY_ROLES);
    const data = await contentService.getSection("library");
    return NextResponse.json({ section: "library", data });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}

export async function PUT(request: Request) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    assertSameOrigin(request);
    const user = await requireRole(...ALLOWED_LIBRARY_ROLES);

    const body = (await request.json().catch(() => null)) as {
      data?: unknown;
    } | null;

    const saved = await contentService.saveSection("library", body?.data);

    revalidatePath("/");
    revalidatePath("/perpustakaan");
    revalidatePath("/perpustakaan/[slug]", "page");
    revalidatePath("/admin");
    revalidatePath("/admin/perpustakaan");
    revalidatePath("/internal");

    logger.info("Koleksi Perpustakaan diperbarui", {
      requestId,
      userId: user.id,
      role: user.role,
      totalItems: Array.isArray(saved) ? saved.length : 0,
      duration_ms: Date.now() - startTime,
    });

    return NextResponse.json({
      section: "library",
      data: saved,
      message: "Koleksi Perpustakaan berhasil disimpan.",
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}
