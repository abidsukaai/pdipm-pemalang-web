import { CmsSection } from "@/features/admin/content.dto";
import { SECTION_KEYS } from "@/features/admin/content.repository";
import { prisma } from "@/shared/lib/prisma";
import { logger } from "@/shared/lib/logger";
import {
  getSupabaseAdmin,
  SUPABASE_MEDIA_BUCKET,
} from "@/shared/lib/supabase-admin";

const MANAGED_FOLDER_PREFIXES = [
  "galeri/",
  "pengurus/",
  "pc/",
  "pr/",
  "berita/",
  "brand/",
  "perpustakaan/",
  "sk/",
];

const PUBLIC_BUCKET_MARKER = `/storage/v1/object/public/${SUPABASE_MEDIA_BUCKET}/`;

function extractPathFromUrl(raw: string): string | null {
  const idx = raw.indexOf(PUBLIC_BUCKET_MARKER);
  if (idx === -1) return null;

  const tail = raw.slice(idx + PUBLIC_BUCKET_MARKER.length).split(/[?#]/)[0];
  if (!tail) return null;

  let decoded = tail;
  try {
    decoded = decodeURIComponent(tail);
  } catch {
    decoded = tail;
  }

  const normalized = decoded.replace(/^\/+/, "");
  if (normalized.includes("..")) return null;

  const isManaged = MANAGED_FOLDER_PREFIXES.some((prefix) =>
    normalized.startsWith(prefix)
  );
  return isManaged ? normalized : null;
}

/** Telusuri seluruh nilai string dalam payload JSON untuk mengumpulkan path Supabase Storage */
function collectManagedStoragePaths(
  value: unknown,
  collector = new Set<string>()
): Set<string> {
  if (!value) return collector;

  if (typeof value === "string") {
    const extracted = extractPathFromUrl(value);
    if (extracted) collector.add(extracted);
    return collector;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      collectManagedStoragePaths(item, collector);
    }
    return collector;
  }

  if (typeof value === "object") {
    for (const propVal of Object.values(value as Record<string, unknown>)) {
      collectManagedStoragePaths(propVal, collector);
    }
  }

  return collector;
}

export const storageCleanupService = {
  /**
   * Hapus otomatis file lama di Supabase Storage yang tidak lagi direferensikan
   * pada section terkait maupun pada section CMS lainnya (fail-safe).
   */
  async cleanupRemovedMedia(
    section: CmsSection,
    previousData: unknown,
    nextData: unknown
  ): Promise<string[]> {
    try {
      const oldPaths = collectManagedStoragePaths(previousData);
      if (oldPaths.size === 0) return [];

      const newPaths = collectManagedStoragePaths(nextData);
      const removedCandidates = Array.from(oldPaths).filter(
        (p) => !newPaths.has(p)
      );

      if (removedCandidates.length === 0) return [];

      // Pastikan file kandidat tidak masih dipakai di section CMS lainnya
      const currentKey = SECTION_KEYS[section];
      const otherKeys = Object.values(SECTION_KEYS).filter(
        (k) => k !== currentKey
      );

      const otherRows = await prisma.cmsSnapshot.findMany({
        where: { key: { in: otherKeys } },
        select: { payload: true },
      });

      const pathsUsedElsewhere = new Set<string>();
      for (const row of otherRows) {
        collectManagedStoragePaths(row.payload, pathsUsedElsewhere);
      }

      const safeToDelete = removedCandidates.filter(
        (p) => !pathsUsedElsewhere.has(p)
      );

      if (safeToDelete.length === 0) return [];

      const supabase = getSupabaseAdmin();
      const { error } = await supabase.storage
        .from(SUPABASE_MEDIA_BUCKET)
        .remove(safeToDelete);

      if (error) {
        logger.error("Gagal menghapus file lama di Supabase Storage", {
          section,
          paths: safeToDelete,
          error: error.message,
        });
        return [];
      }

      logger.info("File media lama dibersihkan dari Supabase Storage", {
        section,
        deletedCount: safeToDelete.length,
        paths: safeToDelete,
      });

      return safeToDelete;
    } catch (error) {
      logger.error("Terjadi kesalahan saat pembersihan otomatis storage", {
        section,
        error: error instanceof Error ? error.message : String(error),
      });
      return [];
    }
  },
};
