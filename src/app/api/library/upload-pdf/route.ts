import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/features/auth/session";
import { AppError, ValidationError } from "@/shared/lib/errors";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { logger } from "@/shared/lib/logger";
import {
  getSupabaseAdmin,
  SUPABASE_MEDIA_BUCKET,
} from "@/shared/lib/supabase-admin";

const ALLOWED_LIBRARY_ROLES = ["SUPER_ADMIN", "BIDANG_PIP"] as const;
const MAX_PDF_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

function sanitizeBaseName(filename: string): string {
  const withoutExt = filename.replace(/\.pdf$/i, "");
  const cleaned = withoutExt
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "dokumen";
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    assertSameOrigin(request);
    const user = await requireRole(...ALLOWED_LIBRARY_ROLES);

    const body = (await request.json().catch(() => null)) as {
      filename?: unknown;
      size?: unknown;
      contentType?: unknown;
    } | null;

    const filename =
      typeof body?.filename === "string" ? body.filename.trim() : "";
    const size = typeof body?.size === "number" ? body.size : 0;
    const contentType =
      typeof body?.contentType === "string"
        ? body.contentType.trim().toLowerCase()
        : "";

    if (!filename || !/\.pdf$/i.test(filename)) {
      throw new ValidationError([
        {
          field: "file",
          message: "Hanya file berformat PDF (.pdf) yang diizinkan.",
        },
      ]);
    }

    if (
      contentType &&
      contentType !== "application/pdf" &&
      contentType !== "application/octet-stream"
    ) {
      throw new ValidationError([
        {
          field: "file",
          message: "Tipe file harus berupa dokumen PDF (application/pdf).",
        },
      ]);
    }

    if (!Number.isFinite(size) || size <= 0) {
      throw new ValidationError([
        {
          field: "file",
          message: "File PDF kosong atau tidak dapat dibaca.",
        },
      ]);
    }

    if (size > MAX_PDF_SIZE_BYTES) {
      throw new ValidationError([
        {
          field: "file",
          message:
            "Ukuran file PDF maksimal 25 MB. Untuk file lebih besar, gunakan opsi Link Google Drive.",
        },
      ]);
    }

    const safeSlug = sanitizeBaseName(filename);
    const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeSlug}.pdf`;
    const storagePath = `perpustakaan-pdf/${uniqueName}`;

    const supabase = getSupabaseAdmin();
    const { data: signedData, error: signedError } = await supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .createSignedUploadUrl(storagePath);

    if (signedError || !signedData?.signedUrl) {
      logger.error("Gagal membuat Signed Upload URL PDF Perpustakaan", {
        requestId,
        bucket: SUPABASE_MEDIA_BUCKET,
        storagePath,
        error: signedError?.message,
      });
      throw new AppError(
        `Gagal menyiapkan unggahan PDF ke Supabase Storage (${signedError?.message || "unknown error"}).`,
        "STORAGE_SIGN_FAILED",
        502,
        true
      );
    }

    const { data: publicData } = supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .getPublicUrl(storagePath);

    logger.info("Signed Upload URL PDF Perpustakaan dibuat", {
      requestId,
      userId: user.id,
      role: user.role,
      storagePath,
      sizeBytes: size,
      duration_ms: Date.now() - startTime,
    });

    return NextResponse.json({
      signedUrl: signedData.signedUrl,
      token: signedData.token,
      storagePath,
      publicUrl: publicData.publicUrl,
      maxSizeBytes: MAX_PDF_SIZE_BYTES,
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}
