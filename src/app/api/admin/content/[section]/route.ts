import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireSessionUser } from "@/features/auth/session";
import { assertValidSection, CmsSection } from "@/features/admin/content.dto";
import { contentService } from "@/features/admin/content.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { ForbiddenError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import { canAccessCmsSection } from "@/shared/lib/rbac";

const SECTION_PUBLIC_PATHS: Record<
  CmsSection,
  Array<{ path: string; type?: "page" | "layout" }>
> = {
  news: [{ path: "/" }, { path: "/berita", type: "layout" }],
  events: [{ path: "/" }, { path: "/kegiatan", type: "layout" }],
  gallery: [{ path: "/" }, { path: "/galeri" }],
  structure: [{ path: "/" }, { path: "/profil/struktur" }],
  branches: [{ path: "/" }, { path: "/pc-pr" }],
  profile: [{ path: "/" }, { path: "/profil/organisasi" }],
  library: [{ path: "/" }, { path: "/perpustakaan", type: "layout" }],
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ section: string }> }
) {
  const requestId = crypto.randomUUID();

  try {
    const user = await requireSessionUser();
    const { section: rawSection } = await context.params;
    const section = assertValidSection(rawSection);

    if (!canAccessCmsSection(user.role, section)) {
      throw new ForbiddenError(
        "Anda tidak memiliki izin untuk mengakses modul konten ini."
      );
    }

    const data = await contentService.getSection(section);
    return NextResponse.json({ section, data });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ section: string }> }
) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    assertSameOrigin(request);
    const user = await requireSessionUser();
    const { section: rawSection } = await context.params;
    const section = assertValidSection(rawSection);

    if (!canAccessCmsSection(user.role, section)) {
      throw new ForbiddenError(
        "Anda tidak memiliki izin untuk mengubah modul konten ini."
      );
    }

    const body = (await request.json().catch(() => null)) as {
      data?: unknown;
    } | null;

    const saved = await contentService.saveSection(section, body?.data);

    // Segarkan cache rute publik terkait, Admin Utama, dan Portal Bidang
    for (const target of SECTION_PUBLIC_PATHS[section]) {
      if (target.type) {
        revalidatePath(target.path, target.type);
      } else {
        revalidatePath(target.path);
      }
    }
    revalidatePath("/admin", "layout");
    revalidatePath("/internal", "layout");

    logger.info("Konten CMS diperbarui di Supabase", {
      requestId,
      userId: user.id,
      role: user.role,
      section,
      duration_ms: Date.now() - startTime,
    });

    return NextResponse.json({
      section,
      data: saved,
      message: "Perubahan berhasil disimpan ke database.",
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}
