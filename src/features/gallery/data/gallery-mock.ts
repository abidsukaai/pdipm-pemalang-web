export interface GalleryPhotoItem {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
  caption: string;
  imageUrl?: string;
  gradient: string;
}

/** Tautan folder Google Drive resmi dokumentasi PD IPM Pemalang (isi melalui Dashboard Admin → Galeri) */
export const GALLERY_DRIVE_URL = "";

export const GALLERY_PHOTOS: GalleryPhotoItem[] = [
  {
    id: "gal-01",
    title: "Pelantikan PD IPM Pemalang Periode 2026–2028",
    dateLabel: "15 November 2026",
    location: "Gedung Dakwah Muhammadiyah Pemalang",
    caption:
      "Momen khidmat pelantikan jajaran Pimpinan Daerah IPM Kabupaten Pemalang bersama PDM dan ortom tingkat daerah.",
    gradient: "from-[#0c4a6e] via-[#0369a1] to-[#38bdf8]",
  },
  {
    id: "gal-02",
    title: "Kajian Pelajar Harmoni & Diskusi Kebangsaan",
    dateLabel: "22 November 2026",
    location: "Aula Perguruan Muhammadiyah Pemalang",
    caption:
      "Dialog hangat pelajar SMA/SMK se-Pemalang membahas peran generasi muda membangun harmoni sosial.",
    gradient: "from-[#0284c7] via-[#38bdf8] to-[#4ade80]",
  },
  {
    id: "gal-03",
    title: "Pekan Olahraga & Seni Pelajar (ASBO Fest)",
    dateLabel: "28 Oktober 2026",
    location: "GOR & Lapangan Muhammadiyah Pemalang",
    caption:
      "Ekspresi bakat olahraga, musik akustik, dan seni rupa kader IPM dari seluruh Pimpinan Cabang se-Kabupaten Pemalang.",
    gradient: "from-[#0369a1] via-[#0ea5e9] to-[#4ade80]",
  },
  {
    id: "gal-04",
    title: "Aksi Penanaman Pohon & Bersih Pesisir Widuri",
    dateLabel: "29 November 2026",
    location: "Kawasan Pesisir Widuri, Pemalang",
    caption:
      "Aksi bersama kader dan PR IPM dalam menghijaukan serta merawat kebersihan kawasan pesisir Kabupaten Pemalang.",
    gradient: "from-[#065f46] via-[#0284c7] to-[#38bdf8]",
  },
  {
    id: "gal-05",
    title: "Lapak Baca & Bedah Buku Pelajar Pemalang",
    dateLabel: "6 Desember 2026",
    location: "Alun-Alun & Taman Kota Pemalang",
    caption:
      "Menghadirkan akses bacaan gratis sekaligus ruang diskusi gagasan pelajar di ruang publik.",
    gradient: "from-[#0c4a6e] via-[#0284c7] to-[#4ade80]",
  },
  {
    id: "gal-06",
    title: "Lokakarya Desain & Media Kreatif Pelajar",
    dateLabel: "10 Desember 2026",
    location: "Lab Komputer SMK Muhammadiyah Pemalang",
    caption:
      "Pelatihan produksi konten visual, tata letak grafis, dan publikasi digital bagi tim media PC & PR.",
    gradient: "from-[#0284c7] via-[#38bdf8] to-[#bae6fd]",
  },
];