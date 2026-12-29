import { FieldError, ValidationError } from "@/shared/lib/errors";
import {
  extractGoogleDriveFileId,
  isDrivePdfCategory,
  LibraryCategory,
  LibraryItem,
} from "@/features/library/data/library-mock";

const VALID_LIBRARY_CATEGORIES: LibraryCategory[] = [
  "E-book",
  "Karya Ilmiah",
  "Artikel",
  "Opini",
];

function slugifyLibraryTitle(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 90);
}

export function validateLibraryList(raw: unknown): LibraryItem[] {
  if (!Array.isArray(raw)) {
    throw new ValidationError([
      {
        field: "data",
        message: "Format daftar perpustakaan harus berupa array.",
      },
    ]);
  }

  const errors: FieldError[] = [];
  const usedSlugs = new Set<string>();
  const normalized: LibraryItem[] = [];

  raw.forEach((entry, index) => {
    if (!entry || typeof entry !== "object") {
      errors.push({
        field: `library[${index}]`,
        message: `Data koleksi ke-${index + 1} tidak valid.`,
      });
      return;
    }

    const r = entry as Record<string, unknown>;
    const title = typeof r.title === "string" ? r.title.trim() : "";
    const author = typeof r.author === "string" ? r.author.trim() : "";
    const summary = typeof r.summary === "string" ? r.summary.trim() : "";
    const publishedAt =
      typeof r.publishedAt === "string" && r.publishedAt.trim()
        ? r.publishedAt.trim()
        : new Intl.DateTimeFormat("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }).format(new Date());

    const category = VALID_LIBRARY_CATEGORIES.includes(
      r.category as LibraryCategory
    )
      ? (r.category as LibraryCategory)
      : null;

    if (!title) {
      errors.push({
        field: `library[${index}].title`,
        message: `Judul koleksi ke-${index + 1} wajib diisi.`,
      });
    }

    if (!category) {
      errors.push({
        field: `library[${index}].category`,
        message: `Kategori koleksi ke-${index + 1} harus salah satu dari E-book, Karya Ilmiah, Artikel, atau Opini.`,
      });
      return;
    }

    if (!author) {
      errors.push({
        field: `library[${index}].author`,
        message: `Nama penulis koleksi "${title || `#${index + 1}`}" wajib diisi.`,
      });
    }

    if (!summary) {
      errors.push({
        field: `library[${index}].summary`,
        message: `Ringkasan/abstrak koleksi "${title || `#${index + 1}`}" wajib diisi.`,
      });
    }

    const driveUrl = typeof r.driveUrl === "string" ? r.driveUrl.trim() : "";
    const rawContent = Array.isArray(r.content)
      ? r.content
          .map((p) => (typeof p === "string" ? p.trim() : ""))
          .filter(Boolean)
      : [];

    if (isDrivePdfCategory(category)) {
      if (!driveUrl) {
        errors.push({
          field: `library[${index}].driveUrl`,
          message: `Tautan Google Drive PDF wajib diisi untuk ${category} "${title || `#${index + 1}`}".`,
        });
      } else if (!extractGoogleDriveFileId(driveUrl)) {
        errors.push({
          field: `library[${index}].driveUrl`,
          message: `Tautan Google Drive untuk "${title || `#${index + 1}`}" tidak valid. Gunakan link file Google Drive (contoh: https://drive.google.com/file/d/.../view).`,
        });
      }
    } else if (rawContent.length === 0) {
      errors.push({
        field: `library[${index}].content`,
        message: `Isi tulisan wajib diisi minimal 1 paragraf untuk ${category} "${title || `#${index + 1}`}".`,
      });
    }

    const baseSlug =
      typeof r.slug === "string" && r.slug.trim()
        ? slugifyLibraryTitle(r.slug)
        : slugifyLibraryTitle(title || `koleksi-${index + 1}`);
    let uniqueSlug = baseSlug || `koleksi-${index + 1}`;
    let suffix = 2;
    while (usedSlugs.has(uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    usedSlugs.add(uniqueSlug);

    const coverUrl =
      typeof r.coverUrl === "string" && r.coverUrl.trim()
        ? r.coverUrl.trim()
        : undefined;
    const year =
      typeof r.year === "string" && r.year.trim() ? r.year.trim() : undefined;
    const readTime =
      typeof r.readTime === "string" && r.readTime.trim()
        ? r.readTime.trim()
        : undefined;
    const pagesLabel =
      typeof r.pagesLabel === "string" && r.pagesLabel.trim()
        ? r.pagesLabel.trim()
        : undefined;

    normalized.push({
      id:
        typeof r.id === "string" && r.id.trim()
          ? r.id.trim()
          : `lib-${Date.now()}-${index + 1}`,
      slug: uniqueSlug,
      title,
      category,
      author,
      publishedAt,
      year,
      readTime: isDrivePdfCategory(category)
        ? undefined
        : readTime || "4 menit baca",
      pagesLabel: isDrivePdfCategory(category) ? pagesLabel : undefined,
      summary,
      coverUrl,
      driveUrl: isDrivePdfCategory(category) ? driveUrl : undefined,
      content: isDrivePdfCategory(category) ? [] : rawContent,
      featured: Boolean(r.featured),
    });
  });

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  return normalized;
}
