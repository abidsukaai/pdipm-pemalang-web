import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/features/admin/require-admin";
import { assertValidSection, CmsSection } from "@/features/admin/content.dto";
import { contentService } from "@/features/admin/content.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { logger } from "@/shared/lib/logger";

const SECTION_PUBLIC_PATHS: Record<CmsSection, string[]> = {
  news: ["/", "/berita"],
  events: ["/", "/kegiatan"],
  gallery: ["/galeri"],
  structure: ["/profil/struktur"],
  branches: ["/", "/pc-pr"],
  profile: ["/", "/profil/organisasi"],
  library: ["/", "/perpustakaan"],
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ section: string }> }
) {
  const requestId = crypto.randomUUID();

  try {
    await requireAdminApi();
    const { section: rawSection } = await context.params;
    const section = assertValidSection(rawSection);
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
    const admin = await requireAdminApi();
    const { section: rawSection } = await context.params;
    const section = assertValidSection(rawSection);

    const body = (await request.json().catch(() => null)) as {
      data?: unknown;
    } | null;

    const saved = await contentService.saveSection(section, body?.data);

    // Segarkan cache rute publik terkait dan ringkasan dashboard admin
    for (const targetPath of SECTION_PUBLIC_PATHS[section]) {
      revalidatePath(targetPath);
    }
    revalidatePath("/admin");

    logger.info("Konten CMS diperbarui di Supabase", {
      requestId,
      userId: admin.id,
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
