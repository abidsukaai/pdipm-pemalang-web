export type LibraryCategory =
  | "E-book"
  | "Karya Ilmiah"
  | "Novel"
  | "Cerpen"
  | "Puisi"
  | "Artikel"
  | "Opini";

export type LibraryCategorySlug =
  | "ebook"
  | "karya-ilmiah"
  | "novel"
  | "cerpen"
  | "puisi"
  | "artikel"
  | "opini";

export type LibraryContentMode = "pdf" | "text";

export interface LibraryItem {
  id: string;
  slug: string;
  title: string;
  category: LibraryCategory;
  contentMode?: LibraryContentMode;
  author: string;
  publishedAt: string;
  year?: string;
  readTime?: string;
  pagesLabel?: string;
  summary: string;
  coverUrl?: string;
  pdfUrl?: string;
  driveUrl?: string;
  content: string[];
  featured?: boolean;
}

export const LIBRARY_CATEGORIES: {
  label: LibraryCategory;
  slug: LibraryCategorySlug;
  defaultMode: LibraryContentMode;
  shortDesc: string;
}[] = [
  {
    label: "E-book",
    slug: "ebook",
    defaultMode: "pdf",
    shortDesc: "Buku digital, modul perkaderan, dan panduan gerakan IPM.",
  },
  {
    label: "Karya Ilmiah",
    slug: "karya-ilmiah",
    defaultMode: "pdf",
    shortDesc: "Makalah, hasil riset pelajar, dan kajian akademis kader.",
  },
  {
    label: "Novel",
    slug: "novel",
    defaultMode: "pdf",
    shortDesc: "Karya fiksi panjang dan kisah inspiratif pelajar Muhammadiyah.",
  },
  {
    label: "Cerpen",
    slug: "cerpen",
    defaultMode: "text",
    shortDesc: "Cerita pendek kreatif penuh makna dari kader IPM Pemalang.",
  },
  {
    label: "Puisi",
    slug: "puisi",
    defaultMode: "text",
    shortDesc: "Antologi sajak, renungan puitis, dan ekspresi rasa pelajar.",
  },
  {
    label: "Artikel",
    slug: "artikel",
    defaultMode: "text",
    shortDesc: "Tulisan informatif, edukatif, dan catatan keilmuan pelajar.",
  },
  {
    label: "Opini",
    slug: "opini",
    defaultMode: "text",
    shortDesc: "Gagasan kritis, esai reflektif, dan sudut pandang kader IPM.",
  },
];

export function isDefaultPdfCategory(category: LibraryCategory): boolean {
  return (
    category === "E-book" ||
    category === "Karya Ilmiah" ||
    category === "Novel"
  );
}

/** Menentukan mode tampilan aktual sebuah koleksi (kompatibel dengan data lama) */
export function resolveLibraryContentMode(
  item: Pick<LibraryItem, "category" | "contentMode" | "pdfUrl" | "driveUrl" | "content">
): LibraryContentMode {
  if (item.contentMode === "pdf" || item.contentMode === "text") {
    return item.contentMode;
  }
  if (item.pdfUrl?.trim() || item.driveUrl?.trim()) {
    return "pdf";
  }
  if (Array.isArray(item.content) && item.content.length > 0) {
    return "text";
  }
  return isDefaultPdfCategory(item.category) ? "pdf" : "text";
}

export function isDrivePdfCategory(category: LibraryCategory): boolean {
  return isDefaultPdfCategory(category);
}

export function categoryToSlug(category: LibraryCategory): LibraryCategorySlug {
  switch (category) {
    case "E-book":
      return "ebook";
    case "Karya Ilmiah":
      return "karya-ilmiah";
    case "Novel":
      return "novel";
    case "Cerpen":
      return "cerpen";
    case "Puisi":
      return "puisi";
    case "Artikel":
      return "artikel";
    case "Opini":
      return "opini";
  }
}

export function slugToCategory(slug?: string | null): LibraryCategory | null {
  switch (slug?.toLowerCase()) {
    case "ebook":
    case "e-book":
      return "E-book";
    case "karya-ilmiah":
      return "Karya Ilmiah";
    case "novel":
      return "Novel";
    case "cerpen":
      return "Cerpen";
    case "puisi":
      return "Puisi";
    case "artikel":
      return "Artikel";
    case "opini":
      return "Opini";
    default:
      return null;
  }
}

/**
 * Validasi URL PDF yang diunggah ke Supabase Storage milik proyek.
 * Mencegah penyisipan URL sembarangan di iframe PDF viewer.
 */
export function isValidSupabasePdfUrl(rawUrl?: string): boolean {
  const value = rawUrl?.trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    const isSupabaseHost = host.endsWith(".supabase.co");
    const isStoragePublicPath = parsed.pathname.includes(
      "/storage/v1/object/public/"
    );
    const isPdfFile = /\.pdf$/i.test(parsed.pathname);
    return isSupabaseHost && isStoragePublicPath && isPdfFile;
  } catch {
    return false;
  }
}

/**
 * Mengekstrak FILE_ID dari berbagai format tautan Google Drive:
 * - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 * - https://drive.google.com/file/d/FILE_ID/preview
 * - https://drive.google.com/open?id=FILE_ID
 * - https://drive.google.com/uc?id=FILE_ID&export=download
 */
export function extractGoogleDriveFileId(rawUrl?: string): string | null {
  const value = rawUrl?.trim();
  if (!value) return null;

  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    if (
      !host.includes("drive.google.com") &&
      !host.includes("docs.google.com")
    ) {
      return null;
    }

    const filePathMatch = parsed.pathname.match(
      /\/file\/d\/([a-zA-Z0-9_-]{10,})/
    );
    if (filePathMatch?.[1]) return filePathMatch[1];

    const idParam = parsed.searchParams.get("id");
    if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) {
      return idParam;
    }

    return null;
  } catch {
    return null;
  }
}

/** Mengubah tautan Google Drive menjadi URL embed khusus baca (mode preview) */
export function toGoogleDrivePreviewUrl(rawUrl?: string): string | null {
  const fileId = extractGoogleDriveFileId(rawUrl);
  if (!fileId) return null;
  return `https://drive.google.com/file/d/${fileId}/preview`;
}

export const LIBRARY_ITEMS: LibraryItem[] = [
  {
    id: "lib-artikel-01",
    slug: "menumbuhkan-budaya-literasi-kritis-pelajar-pemalang",
    title:
      "Menumbuhkan Budaya Literasi Kritis di Lingkungan Pelajar Pemalang",
    category: "Artikel",
    contentMode: "text",
    author: "Bidang PIP PD IPM Pemalang",
    publishedAt: "29 Desember 2026",
    year: "2026",
    readTime: "4 menit baca",
    summary:
      "Membaca bukan sekadar rutinitas menghafal teks, melainkan pondasi utama kader pelajar Muhammadiyah untuk memahami zaman secara jernih dan kreatif.",
    content: [
      "Di tengah derasnya arus informasi pendek di media sosial, pelajar masa kini dihadapkan pada tantangan besar: melimpahnya bacaan ringan namun minimnya ruang refleksi mendalam. Di sinilah peran strategis Bidang Pengkajian Ilmu Pengetahuan (PIP) hadir.",
      "Melalui gerakan literasi di tingkat Pimpinan Ranting dan Pimpinan Cabang se-Kabupaten Pemalang, IPM mendorong pelajar untuk tidak hanya menjadi konsumen informasi, melainkan juga produsen gagasan yang bermanfaat.",
      "Langkah sederhana bisa dimulai dari bedah buku rutin bulanan, menulis catatan reflektif selepas kajian, hingga mempublikasikan karya tulis pelajar di Perpustakaan Digital PD IPM Pemalang.",
    ],
    featured: true,
  },
  {
    id: "lib-opini-01",
    slug: "pelajar-harmoni-di-era-kecerdasan-buatan",
    title:
      "Pelajar Harmoni di Era Kecerdasan Buatan: Antara Kemudahan dan Kemandirian Berpikir",
    category: "Opini",
    contentMode: "text",
    author: "Tim Literasi PD IPM Pemalang",
    publishedAt: "29 Desember 2026",
    year: "2026",
    readTime: "5 menit baca",
    summary:
      "Teknologi AI membuka peluang belajar luar biasa bagi pelajar, tetapi tanpa etika dan daya nalar kritis, kita justru berisiko kehilangan orisinalitas gagasan.",
    content: [
      "Kehadiran kecerdasan buatan telah mengubah cara pelajar mencari referensi, menyusun catatan, hingga memecahkan persoalan belajar sehari-hari. Dalam hitungan detik, ringkasan panjang dapat tersaji di layar gawai.",
      "Namun kemudahan tersebut membawa pertanyaan mendasar bagi gerakan pelajar: apakah kita sedang memanfaatkan teknologi sebagai alat bantu belajar, atau perlahan menyerahkan proses berpikir kita kepadanya?",
      "Semangat #PelajarHarmoni mengajak kader IPM Pemalang bersikap bijak—adaptif terhadap inovasi digital, namun tetap memegang teguh kejujuran ilmiah, kebiasaan membaca sumber asli, dan keberanian merumuskan pendapat sendiri.",
    ],
    featured: false,
  },
];
