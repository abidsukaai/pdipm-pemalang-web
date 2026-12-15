import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/features/admin/require-admin";
import { AppError, ValidationError } from "@/shared/lib/errors";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { logger } from "@/shared/lib/logger";
import {
  getSupabaseAdmin,
  SUPABASE_MEDIA_BUCKET,
} from "@/shared/lib/supabase-admin";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_FOLDERS = new Set([
  "galeri",
  "pengurus",
  "pc",
  "pr",
  "berita",
  "brand",
  "sk",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

/** Verifikasi signature byte asli file agar tidak bisa disamarkan */
function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  switch (mimeType) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/webp":
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "application/pdf":
      return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    default:
      return false;
  }
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    assertSameOrigin(request);
    const admin = await requireAdminApi();
    const formData = await request.formData();

    const file = formData.get("file");
    const rawFolder = String(formData.get("folder") || "galeri")
      .trim()
      .toLowerCase();

    if (!ALLOWED_FOLDERS.has(rawFolder)) {
      throw new ValidationError([
        { field: "folder", message: "Folder tujuan upload tidak diizinkan." },
      ]);
    }

    if (!(file instanceof File) || file.size === 0) {
      throw new ValidationError([
        {
          field: "file",
          message: "Pilih file terlebih dahulu sebelum mengunggah.",
        },
      ]);
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new ValidationError([
        { field: "file", message: "Ukuran file maksimal 5 MB." },
      ]);
    }

    const ext = MIME_TO_EXT[file.type];
    if (!ext) {
      throw new ValidationError([
        {
          field: "file",
          message:
            "Format file tidak didukung. Gunakan JPG, PNG, WebP, atau PDF.",
        },
      ]);
    }

    if (rawFolder !== "sk" && ext === ".pdf") {
      throw new ValidationError([
        {
          field: "file",
          message: "File PDF hanya diizinkan untuk dokumen SK.",
        },
      ]);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesMagicBytes(buffer, file.type)) {
      throw new ValidationError([
        {
          field: "file",
          message: "Isi file tidak sesuai dengan format gambar/PDF yang dipilih.",
        },
      ]);
    }

    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    const storagePath = `${rawFolder}/${filename}`;

    const supabase = getSupabaseAdmin();
    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      logger.error("Gagal upload ke Supabase Storage", {
        requestId,
        bucket: SUPABASE_MEDIA_BUCKET,
        storagePath,
        error: uploadError.message,
      });
      throw new AppError(
        `Gagal mengunggah file ke Supabase Storage (${uploadError.message}). Pastikan bucket "${SUPABASE_MEDIA_BUCKET}" sudah dibuat dan berstatus Public.`,
        "STORAGE_UPLOAD_FAILED",
        502,
        true
      );
    }

    const { data: publicData } = supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .getPublicUrl(storagePath);

    logger.info("File berhasil diunggah ke Supabase Storage", {
      requestId,
      userId: admin.id,
      bucket: SUPABASE_MEDIA_BUCKET,
      storagePath,
      fileType: file.type,
      sizeBytes: file.size,
      duration_ms: Date.now() - startTime,
    });

    return NextResponse.json({
      url: publicData.publicUrl,
      filename,
      size: file.size,
      storagePath,
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}