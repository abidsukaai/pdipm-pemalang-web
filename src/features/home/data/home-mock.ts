export interface HomeStatItem {
  label: string;
  value: string;
  detail: string;
}

export interface GreetingPillar {
  id: string;
  label: string;
  detail: string;
  variant: "light" | "blue" | "mint";
}

export interface HomeEventItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  dayNumber: string;
  monthShort: string;
  dateLabel: string;
  location: string;
  accent: "sky" | "mint" | "blue";
}

export interface HomeArticleItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  accentFrom: string;
  accentTo: string;
}

export interface HomeGalleryItem {
  id: string;
  title: string;
  album: string;
  dateLabel: string;
  caption: string;
  gradient: string;
}

export const HOME_STATS: HomeStatItem[] = [
  {
    label: "Bidang Gerakan",
    value: "8",
    detail: "Organisasi, Perkaderan, KDI, PIP, ASBO, PKK, TI, dan LH.",
  },
  {
    label: "Pimpinan Cabang",
    value: "14+",
    detail: "Tersebar di kecamatan-kecamatan se-Kabupaten Pemalang.",
  },
  {
    label: "Pimpinan Ranting",
    value: "45+",
    detail: "Berbasis sekolah Muhammadiyah dan desa/kelurahan aktif.",
  },
];

export const CHAIRMAN_GREETING = {
  stickerTop: "PELAJAR HARMONI",
  hashtag: "#PelajarHarmoni",
  name: "KETUA UMUM PD IPM PEMALANG",
  roleBadge: "Ketua Umum",
  periodBadge: "Periode 2025–2027",
  photoPath: "/images/ketum/ketua-umum.png",
  introText:
    "Website resmi ini hadir sebagai ruang informasi terbuka, dokumentasi gerak, dan rumah kolaborasi bagi seluruh pelajar Muhammadiyah di Kabupaten Pemalang.",
  pillars: [
    {
      id: "ilmu",
      label: "Unggul di ilmu",
      detail: "Mendorong tradisi literasi, diskusi kritis, dan prestasi akademik maupun non-akademik pelajar Pemalang.",
      variant: "light",
    },
    {
      id: "gerak",
      label: "Harmonis di gerak",
      detail: "Menyatukan langkah Pimpinan Daerah, Cabang, hingga Ranting dalam kolaborasi yang hangat dan solid.",
      variant: "blue",
    },
    {
      id: "karya",
      label: "Karya buat Pemalang",
      detail: "Hadir memberi dampak nyata melalui dakwah kreatif, kepedulian sosial, dan aksi ramah lingkungan.",
      variant: "mint",
    },
  ] as GreetingPillar[],
};

export const UPCOMING_EVENTS: HomeEventItem[] = [
  {
    id: "evt-1",
    title: "Pelatihan Kader Taruna Melati II (PKTM II) Pemalang",
    slug: "pelatihan-kader-taruna-melati-2-pemalang",
    category: "Bidang Perkaderan",
    dayNumber: "24",
    monthShort: "DES",
    dateLabel: "24–27 Desember 2026",
    location: "Komplek Perguruan Muhammadiyah Pemalang",
    accent: "sky",
  },
  {
    id: "evt-2",
    title: "Rapat Kerja Daerah (Rakerda) & Konsolidasi PC",
    slug: "rakerda-konsolidasi-pc-pemalang",
    category: "Bidang Organisasi",
    dayNumber: "10",
    monthShort: "JAN",
    dateLabel: "10 Januari 2027",
    location: "Gedung Dakwah Muhammadiyah Kab. Pemalang",
    accent: "mint",
  },
  {
    id: "evt-3",
    title: "Kelas Desain & Literasi Digital Pelajar Harmoni",
    slug: "kelas-desain-literasi-digital-pelajar-harmoni",
    category: "Bidang TI & PIP",
    dayNumber: "18",
    monthShort: "JAN",
    dateLabel: "18 Januari 2027",
    location: "Aula SMK Muhammadiyah Pemalang",
    accent: "blue",
  },
];

export const LATEST_ARTICLES: HomeArticleItem[] = [
  {
    id: "art-1",
    title: "Mengusung Semangat Pelajar Harmoni, PD IPM Pemalang Siap Perkuat Kolaborasi Ranting",
    slug: "semangat-pelajar-harmoni-perkuat-kolaborasi-ranting",
    category: "Berita Daerah",
    publishedAt: "12 Desember 2026",
    readTime: "4 menit baca",
    excerpt:
      "Langkah strategis periode 2025–2027 difokuskan pada pendampingan aktif ranting sekolah, literasi digital, dan dakwah kreatif pelajar.",
    accentFrom: "from-brand-blue-deep",
    accentTo: "to-brand-sky",
  },
  {
    id: "art-2",
    title: "Opini Pelajar: Merawat Budaya Literasi di Tengah Arus Konten Singkat",
    slug: "merawat-budaya-literasi-tengah-arus-konten-singkat",
    category: "Opini Pelajar",
    publishedAt: "8 Desember 2026",
    readTime: "5 menit baca",
    excerpt:
      "Bagaimana komunitas pelajar Pemalang mengubah media sosial menjadi ruang diskusi buku, gagasan kritis, dan karya tulis berdampak.",
    accentFrom: "from-brand-blue",
    accentTo: "to-brand-mint",
  },
  {
    id: "art-3",
    title: "Aksi Hijau Bidang LH: Pelajar Muhammadiyah Pemalang Gelar Gerakan Sekolah Minim Sampah",
    slug: "aksi-hijau-gerakan-sekolah-minim-sampah",
    category: "Rilis Pers",
    publishedAt: "3 Desember 2026",
    readTime: "3 menit baca",
    excerpt:
      "Melibatkan ratusan kader dari berbagai ranting, kampanye ini mengajak pelajar membiasakan tumbler dan pemilahan sampah harian.",
    accentFrom: "from-emerald-500",
    accentTo: "to-brand-sky",
  },
];

export const GALLERY_HIGHLIGHTS: HomeGalleryItem[] = [
  {
    id: "gal-1",
    title: "Pelantikan PD IPM Pemalang Periode 2025–2027",
    album: "Seremonial & Organisasi",
    dateLabel: "November 2026",
    caption:
      "Momen pelantikan jajaran Pimpinan Daerah IPM Kabupaten Pemalang bersama PDM dan ortom tingkat daerah.",
    gradient: "from-[#0369a1] via-[#0284c7] to-[#38bdf8]",
  },
  {
    id: "gal-2",
    title: "Kajian Pelajar Harmoni & Diskusi Kebangsaan",
    album: "KDI & Dakwah",
    dateLabel: "November 2026",
    caption:
      "Dialog hangat pelajar SMA/SMK se-Pemalang membahas peran generasi muda membangun harmoni sosial.",
    gradient: "from-[#0284c7] via-[#38bdf8] to-[#4ade80]",
  },
  {
    id: "gal-3",
    title: "Pekan Olahraga & Seni Pelajar (ASBO Fest)",
    album: "ASBO",
    dateLabel: "Oktober 2026",
    caption:
      "Ekspresi bakat olahraga, musik akustik, dan seni rupa kader IPM dari seluruh Pimpinan Cabang se-Pemalang.",
    gradient: "from-[#0c4a6e] via-[#0284c7] to-[#4ade80]",
  },
  {
    id: "gal-4",
    title: "Aksi Penanaman Pohon & Edukasi Lingkungan",
    album: "Lingkungan Hidup",
    dateLabel: "Oktober 2026",
    caption:
      "Kolaborasi Bidang LH bersama PR IPM dalam menghijaukan lingkungan sekolah dan pesisir Pemalang.",
    gradient: "from-[#0f766e] via-[#0284c7] to-[#38bdf8]",
  },
];