import crypto from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { requireSessionUser } from "@/features/auth/session";
import {
  AppError,
  ForbiddenError,
  ValidationError,
} from "@/shared/lib/errors";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { logger } from "@/shared/lib/logger";
import {
  getSupabaseAdmin,
  SUPABASE_MEDIA_BUCKET,
} from "@/shared/lib/supabase-admin";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_IMAGE_PIXELS = 40_000_000; // Batasi 40 MP agar aman dari decompression bomb

const ALLOWED_FOLDERS = new Set([
  "galeri",
  "pengurus",
  "pc",
  "pr",
  "berita",
  "brand",
  "sk",
  "perpustakaan",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

interface ImageOptimizationProfile {
  maxWidth: number;
  maxHeight: number;
  quality: number;
  alphaQuality: number;
}

const FOLDER_IMAGE_PROFILES: Record<string, ImageOptimizationProfile> = {
  galeri: { maxWidth: 1600, maxHeight: 1600, quality: 82, alphaQuality: 90 },
  berita: { maxWidth: 1600, maxHeight: 1200, quality: 82, alphaQuality: 90 },
  pengurus: { maxWidth: 1000, maxHeight: 1250, quality: 85, alphaQuality: 95 },
  pc: { maxWidth: 900, maxHeight: 1200, quality: 84, alphaQuality: 95 },
  pr: { maxWidth: 900, maxHeight: 1200, quality: 84, alphaQuality: 95 },
  brand: { maxWidth: 800, maxHeight: 800, quality: 90, alphaQuality: 100 },
  sk: { maxWidth: 1800, maxHeight: 2400, quality: 85, alphaQuality: 90 },
  perpustakaan: {
    maxWidth: 1200,
    maxHeight: 1600,
    quality: 84,
    alphaQuality: 90,
  },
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

/** Kompresi, auto-rotasi EXIF, hapus metadata, dan konversi gambar ke WebP */
async function optimizeImageToWebp(
  inputBuffer: Buffer,
  folder: string
): Promise<Buffer> {
  const profile = FOLDER_IMAGE_PROFILES[folder] ?? FOLDER_IMAGE_PROFILES.galeri;

  try {
    return await sharp(inputBuffer, { limitInputPixels: MAX_IMAGE_PIXELS })
      .rotate()
      .resize({
        width: profile.maxWidth,
        height: profile.maxHeight,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: profile.quality,
        alphaQuality: profile.alphaQuality,
        effort: 4,
      })
      .toBuffer();
  } catch {
    throw new ValidationError([
      {
        field: "file",
        message:
          "File gambar rusak, resolusi terlalu besar, atau tidak dapat diproses. Silakan pilih file gambar lain.",
      },
    ]);
  }
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    assertSameOrigin(request);
    const user = await requireSessionUser();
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

    const canUpload =
      user.role === "SUPER_ADMIN" ||
      (user.role === "BIDANG_PIP" && rawFolder === "perpustakaan");
    if (!canUpload) {
      throw new ForbiddenError(
        "Anda tidak memiliki izin untuk mengunggah file ke folder ini."
      );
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

    const originalExt = MIME_TO_EXT[file.type];
    if (!originalExt) {
      throw new ValidationError([
        {
          field: "file",
          message:
            "Format file tidak didukung. Gunakan JPG, PNG, WebP, atau PDF.",
        },
      ]);
    }

    if (rawFolder !== "sk" && originalExt === ".pdf") {
      throw new ValidationError([
        {
          field: "file",
          message: "File PDF hanya diizinkan untuk dokumen SK.",
        },
      ]);
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    if (!matchesMagicBytes(rawBuffer, file.type)) {
      throw new ValidationError([
        {
          field: "file",
          message:
            "Isi file tidak sesuai dengan format gambar/PDF yang dipilih.",
        },
      ]);
    }

    const isPdf = file.type === "application/pdf";
    const uploadBuffer = isPdf
      ? rawBuffer
      : await optimizeImageToWebp(rawBuffer, rawFolder);
    const uploadExt = isPdf ? ".pdf" : ".webp";
    const uploadMimeType = isPdf ? "application/pdf" : "image/webp";

    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${uploadExt}`;
    const storagePath = `${rawFolder}/${filename}`;

    const supabase = getSupabaseAdmin();
    const { error: uploadError } = await supabase.storage
      .from(SUPABASE_MEDIA_BUCKET)
      .upload(storagePath, uploadBuffer, {
        contentType: uploadMimeType,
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
      userId: user.id,
      bucket: SUPABASE_MEDIA_BUCKET,
      storagePath,
      originalType: file.type,
      storedType: uploadMimeType,
      originalSizeBytes: rawBuffer.length,
      storedSizeBytes: uploadBuffer.length,
      duration_ms: Date.now() - startTime,
    });

    return NextResponse.json({
      url: publicData.publicUrl,
      filename,
      size: uploadBuffer.length,
      originalSize: rawBuffer.length,
      contentType: uploadMimeType,
      storagePath,
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}
