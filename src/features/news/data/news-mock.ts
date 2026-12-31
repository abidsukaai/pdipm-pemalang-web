export type ArticleCategory = "Berita Daerah" | "Opini Pelajar" | "Rilis Pers";
export type ArticleStatus = "PUBLISHED" | "DRAFT";

export interface NewsArticleItem {
  id: string;
  title: string;
  slug: string;
  category: ArticleCategory;
  status?: ArticleStatus;
  author: string;
  authorRole: string;
  publishedAt: string;
  readTime: string;
  featured?: boolean;
  imageUrl?: string;
  excerpt: string;
  content: string[];
  accentFrom: string;
  accentTo: string;
}

export function resolveArticleStatus(
  item: Pick<NewsArticleItem, "status">
): ArticleStatus {
  return item.status === "DRAFT" ? "DRAFT" : "PUBLISHED";
}

export const NEWS_ARTICLES: NewsArticleItem[] = [
  {
    id: "news-01",
    title:
      "Mengusung Semangat Pelajar Harmoni, PD IPM Pemalang Siap Perkuat Kolaborasi Ranting",
    slug: "semangat-pelajar-harmoni-perkuat-kolaborasi-ranting",
    category: "Berita Daerah",
    status: "PUBLISHED",
    author: "Tim Media & PIP",
    authorRole: "PD IPM Kab. Pemalang",
    publishedAt: "12 Desember 2026",
    readTime: "4 menit baca",
    featured: true,
    excerpt:
      "Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Pemalang meneguhkan sinergi antar-Pimpinan Cabang dan Pimpinan Ranting dalam rapat kerja daerah untuk menghadirkan gerakan pelajar yang inklusif dan berdampak.",
    content: [
      "PEMALANG — Pimpinan Daerah Ikatan Pelajar Muhammadiyah (PD IPM) Kabupaten Pemalang menggelar Rapat Kerja Pimpinan Daerah sebagai langkah awal menyelaraskan arah gerak organisasi periode berjalan. Kegiatan ini diikuti oleh jajaran Pimpinan Harian, delapan ketua dan sekretaris bidang, serta perwakilan Pimpinan Cabang se-Kabupaten Pemalang.",
      "Ketua Umum PD IPM Kabupaten Pemalang menegaskan bahwa semangat Pelajar Harmoni bukan sekadar slogan, melainkan komitmen nyata untuk merangkul seluruh Pimpinan Ranting di sekolah maupun desa agar tumbuh bersama melalui pendampingan yang berkelanjutan.",
      "Melalui sistem koordinasi terpadu dan penguatan basis literasi serta perkaderan, PD IPM Pemalang menargetkan setiap ranting memiliki program unggulan yang relevan dengan kebutuhan pelajar di wilayah masing-masing.",
    ],
    accentFrom: "from-[#0c4a6e]",
    accentTo: "to-[#0284c7]",
  },
  {
    id: "news-02",
    title:
      "Bidang Perkaderan Siapkan Skema Pendampingan Taruna Melati 1 Terpadu se-Pemalang",
    slug: "bidang-perkaderan-siapkan-pendampingan-taruna-melati-1",
    category: "Berita Daerah",
    status: "PUBLISHED",
    author: "Bidang Perkaderan",
    authorRole: "PD IPM Kab. Pemalang",
    publishedAt: "8 Desember 2026",
    readTime: "3 menit baca",
    featured: false,
    excerpt:
      "Standardisasi kurikulum dan pendampingan fasilitator disiapkan untuk membantu Pimpinan Cabang dan Ranting menyelenggarakan Pelatihan Kader Taruna Melati 1 secara lebih terukur.",
    content: [
      "PEMALANG — Bidang Perkaderan PD IPM Kabupaten Pemalang merumuskan skema pendampingan Pelatihan Kader Taruna Melati 1 (PKTM 1) bagi seluruh Pimpinan Cabang dan Pimpinan Ranting Muhammadiyah di wilayah Kabupaten Pemalang.",
      "Langkah ini diambil agar proses perkaderan di tingkat akar rumput memiliki standar materi ideologi, kepemimpinan, serta tindak lanjut pasca-pelatihan yang terpantau dalam database kader daerah.",
      "Setiap cabang yang akan menyelenggarakan perkaderan kini dapat mengajukan pendampingan tim fasilitator daerah lebih awal agar proses persiapan berjalan efektif.",
    ],
    accentFrom: "from-[#0369a1]",
    accentTo: "to-[#38bdf8]",
  },
  {
    id: "news-03",
    title:
      "Pelajar di Era Kecerdasan Buatan: Menjaga Nalar Kritis dan Etika Digital",
    slug: "pelajar-di-era-kecerdasan-buatan-nalar-kritis-etika-digital",
    category: "Opini Pelajar",
    status: "PUBLISHED",
    author: "Bidang Pengkajian Ilmu Pengetahuan",
    authorRole: "PD IPM Kab. Pemalang",
    publishedAt: "3 Desember 2026",
    readTime: "5 menit baca",
    featured: false,
    excerpt:
      "Kemudahan teknologi kecerdasan buatan membuka peluang belajar tanpa batas bagi pelajar, namun tetap menuntut kejujuran akademik serta ketajaman berpikir kritis.",
    content: [
      "Perkembangan teknologi kecerdasan buatan (AI) telah mengubah cara pelajar mencari referensi, menyusun gagasan, hingga berkarya di ruang digital. Bagi kader Ikatan Pelajar Muhammadiyah, gelombang perubahan ini adalah peluang besar untuk mempercepat tradisi literasi dan riset pelajar.",
      "Namun, kecepatan teknologi tidak boleh menggantikan proses berpikir mandiri. Pelajar berkemajuan perlu menempatkan teknologi sebagai alat bantu belajar, bukan jalan pintas yang menumpulkan daya analisis maupun mengabaikan etika kejujuran ilmiah.",
      "Melalui komunitas baca dan ruang diskusi di tingkat ranting, pelajar Pemalang diharapkan mampu menjadi kreator konten positif sekaligus pengguna teknologi yang bijak.",
    ],
    accentFrom: "from-[#065f46]",
    accentTo: "to-[#38bdf8]",
  },
  {
    id: "news-04",
    title:
      "Rilis Pers: PD IPM Pemalang Buka Kanal Publikasi & Dokumentasi Kegiatan Cabang dan Ranting",
    slug: "rilis-pers-kanal-publikasi-dokumentasi-cabang-ranting",
    category: "Rilis Pers",
    status: "PUBLISHED",
    author: "Bidang Teknologi Informasi",
    authorRole: "PD IPM Kab. Pemalang",
    publishedAt: "28 November 2026",
    readTime: "3 menit baca",
    featured: false,
    excerpt:
      "Portal resmi PD IPM Pemalang kini memfasilitasi publikasi berita kegiatan, arsip dokumentasi, dan direktori aktif PC maupun PR se-Kabupaten Pemalang.",
    content: [
      "PEMALANG — Bidang Teknologi Informasi bersama Bidang Pengkajian Ilmu Pengetahuan PD IPM Kabupaten Pemalang resmi membuka kanal publikasi kegiatan bagi seluruh Pimpinan Cabang dan Pimpinan Ranting.",
      "Melalui portal ini, setiap dinamika positif pelajar Muhammadiyah di tingkat kecamatan maupun sekolah dapat terdokumentasi dengan rapi dan mudah diakses oleh masyarakat luas.",
      "Pengurus PC dan PR dapat mengirimkan rilis kegiatan beserta foto dokumentasi terbaik melalui admin media daerah untuk diterbitkan secara berkala.",
    ],
    accentFrom: "from-[#0284c7]",
    accentTo: "to-[#4ade80]",
  },
];
