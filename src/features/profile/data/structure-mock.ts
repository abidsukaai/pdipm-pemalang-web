export type CardAccentTheme = "blue" | "sky" | "mint";

export type MemberRoleBadge =
  | "KETUA UMUM"
  | "SEKRETARIS UMUM"
  | "BENDAHARA"
  | "KETUA BIDANG"
  | "SEKRETARIS BIDANG"
  | "ANGGOTA";

export interface StructurePerson {
  name: string;
  roleBadge: MemberRoleBadge;
}

export interface PimpinanHarianMember {
  id: string;
  roleTitle: string;
  backdropText: string;
  name: string;
  photoPath: string;
  period: string;
  accent: CardAccentTheme;
  ornamentType: "ketum" | "sekum" | "bendahara";
  tagline: string;
  people: StructurePerson[];
  responsibilities: string[];
}

export interface BidangDivisionItem {
  id: string;
  order: string;
  shortTitle: string;
  backdropText: string;
  fullName: string;
  photoPath: string;
  accent: CardAccentTheme;
  ketuaBidang: string;
  sekretarisBidang: string;
  anggota: string[];
  fokusGerakan: string;
  programUnggulan: string[];
}

/** Mengambil 2 huruf inisial nama untuk Avatar Otomatis */
export function getInitials(fullName: string): string {
  const cleaned = fullName.replace(/[^a-zA-Z0-9\s]/g, "").trim();
  if (!cleaned) return "IP";
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const PIMPINAN_HARIAN: {
  ketuaUmum: PimpinanHarianMember;
  sekretarisUmum: PimpinanHarianMember;
  bendahara1: PimpinanHarianMember;
  bendahara2: PimpinanHarianMember;
} = {
  ketuaUmum: {
    id: "ketua-umum",
    roleTitle: "Ketua Umum",
    backdropText: "KETUM",
    name: "Ketua Umum PD IPM Pemalang",
    photoPath: "/images/pengurus/ketua-umum.png",
    period: "Periode 2025–2027",
    accent: "blue",
    ornamentType: "ketum",
    tagline: "Nahkoda Utama Gerakan #PelajarHarmoni",
    people: [
      {
        name: "Ketua Umum PD IPM Pemalang",
        roleBadge: "KETUA UMUM",
      },
    ],
    responsibilities: [
      "Memimpin dan mengoordinasikan seluruh kebijakan strategis PD IPM Kabupaten Pemalang.",
      "Mewakili organisasi dalam forum resmi persyarikatan, pemerintah daerah, dan lintas organisasi pelajar.",
      "Menjaga soliditas pimpinan harian serta sinergi antar 8 bidang gerakan.",
    ],
  },
  sekretarisUmum: {
    id: "sekretaris-umum",
    roleTitle: "Sekretaris Umum",
    backdropText: "SEKRETARIS",
    name: "Sekretaris Umum PD IPM Pemalang",
    photoPath: "/images/pengurus/sekretaris-umum.png",
    period: "Periode 2025–2027",
    accent: "sky",
    ornamentType: "sekum",
    tagline: "Pusat Tata Kelola & Administrasi Gerakan",
    people: [
      {
        name: "Sekretaris Umum PD IPM Pemalang",
        roleBadge: "SEKRETARIS UMUM",
      },
    ],
    responsibilities: [
      "Mengelola sistem kesekretariatan, persuratan, dan dokumentasi resmi organisasi.",
      "Menyelaraskan jadwal program kerja lintas bidang serta koordinasi Pimpinan Cabang.",
      "Memastikan tertib administrasi organisasi di seluruh tingkatan PD, PC, dan PR.",
    ],
  },
  bendahara1: {
    id: "bendahara-1",
    roleTitle: "Bendahara 1",
    backdropText: "BENDAHARA",
    name: "Bendahara 1 PD IPM Pemalang",
    photoPath: "/images/pengurus/bendahara-1.png",
    period: "Periode 2025–2027",
    accent: "mint",
    ornamentType: "bendahara",
    tagline: "Transparansi & Kemandirian Finansial",
    people: [
      {
        name: "Bendahara 1 PD IPM Pemalang",
        roleBadge: "BENDAHARA",
      },
    ],
    responsibilities: [
      "Menyusun perencanaan anggaran pendapatan dan belanja organisasi secara akuntabel.",
      "Mengelola pencatatan keuangan utama dan pelaporan berkala kepada pimpinan.",
      "Mendukung pendanaan program strategis seluruh bidang gerakan.",
    ],
  },
  bendahara2: {
    id: "bendahara-2",
    roleTitle: "Bendahara 2",
    backdropText: "BENDAHARA",
    name: "Bendahara 2 PD IPM Pemalang",
    photoPath: "/images/pengurus/bendahara-2.png",
    period: "Periode 2025–2027",
    accent: "sky",
    ornamentType: "bendahara",
    tagline: "Pengelolaan Aset & Sirkulasi Anggaran",
    people: [
      {
        name: "Bendahara 2 PD IPM Pemalang",
        roleBadge: "BENDAHARA",
      },
    ],
    responsibilities: [
      "Mendampingi pengelolaan kas harian, inventaris sekretariat, dan administrasi keuangan.",
      "Mengawal tertib pelaporan keuangan setiap kepanitiaan kegiatan daerah.",
      "Bersinergi dengan Bidang PKK dalam penguatan kemandirian dana organisasi.",
    ],
  },
};

export const BIDANG_LIST: BidangDivisionItem[] = [
  {
    id: "bidang-organisasi",
    order: "01",
    shortTitle: "Bidang Organisasi",
    backdropText: "ORGANISASI",
    fullName: "Bidang Organisasi",
    photoPath: "/images/pengurus/bidang-organisasi.png",
    accent: "blue",
    ketuaBidang: "Ketua Bidang Organisasi",
    sekretarisBidang: "Sekretaris Bidang Organisasi",
    anggota: [
      "Anggota Bidang Organisasi 1",
      "Anggota Bidang Organisasi 2",
      "Anggota Bidang Organisasi 3",
    ],
    fokusGerakan:
      "Memperkuat konsolidasi kelembagaan, pendampingan Pimpinan Cabang (PC) dan Pimpinan Ranting (PR), serta tata tertib organisasi se-Kabupaten Pemalang.",
    programUnggulan: [
      "Rapat Kerja Daerah (Rakerda) & Konsolidasi PC–PR",
      "Turba (Turun ke Bawah) & Pendampingan Ranting Sekolah",
      "Pendataan & Pemetaan Struktur PC dan PR se-Pemalang",
    ],
  },
  {
    id: "bidang-perkaderan",
    order: "02",
    shortTitle: "Bidang Perkaderan",
    backdropText: "PERKADERAN",
    fullName: "Bidang Perkaderan",
    photoPath: "/images/pengurus/bidang-perkaderan.png",
    accent: "mint",
    ketuaBidang: "Ketua Bidang Perkaderan",
    sekretarisBidang: "Sekretaris Bidang Perkaderan",
    anggota: [
      "Anggota Bidang Perkaderan 1",
      "Anggota Bidang Perkaderan 2",
      "Anggota Bidang Perkaderan 3",
    ],
    fokusGerakan:
      "Menyiapkan kader pelajar yang militan, berkarakter Islami, dan siap menjadi pemimpin masa depan melalui sistem perkaderan IPM yang terarah.",
    programUnggulan: [
      "Pelatihan Kader Taruna Melati II (PKTM II) Pemalang",
      "Pelatihan Fasilitator & Pendamping Perkaderan Cabang",
      "Follow-Up & Sekolah Kader Berkelanjutan",
    ],
  },
  {
    id: "bidang-kdi",
    order: "03",
    shortTitle: "Bidang KDI",
    backdropText: "KDI",
    fullName: "Bidang Kajian Dakwah Islam",
    photoPath: "/images/pengurus/bidang-kdi.png",
    accent: "sky",
    ketuaBidang: "Ketua Bidang KDI",
    sekretarisBidang: "Sekretaris Bidang KDI",
    anggota: [
      "Anggota Bidang KDI 1",
      "Anggota Bidang KDI 2",
      "Anggota Bidang KDI 3",
    ],
    fokusGerakan:
      "Menghadirkan dakwah pelajar yang menggembirakan, ramah, dan kontekstual dengan problematika remaja masa kini.",
    programUnggulan: [
      "Kajian Pelajar Harmoni & Ngaji Bareng Ranting",
      "Pelatihan Dai Pelajar Muhammadiyah Pemalang",
      "Gerakan Pelajar Tertib Ibadah & Tadarus Kreatif",
    ],
  },
  {
    id: "bidang-pip",
    order: "04",
    shortTitle: "Bidang PIP",
    backdropText: "PIP",
    fullName: "Bidang Pengkajian Ilmu Pengetahuan",
    photoPath: "/images/pengurus/bidang-pip.png",
    accent: "blue",
    ketuaBidang: "Ketua Bidang PIP",
    sekretarisBidang: "Sekretaris Bidang PIP",
    anggota: [
      "Anggota Bidang PIP 1",
      "Anggota Bidang PIP 2",
      "Anggota Bidang PIP 3",
    ],
    fokusGerakan:
      "Menghidupkan tradisi membaca, menulis, diskusi ilmiah, serta nalar kritis di kalangan pelajar Kabupaten Pemalang.",
    programUnggulan: [
      "Lapak Baca & Bedah Buku Pelajar Pemalang",
      "Kelas Menulis Opini & Karya Ilmiah Remaja",
      "Forum Diskusi Isu Pendidikan & Kepelajaran",
    ],
  },
  {
    id: "bidang-asbo",
    order: "05",
    shortTitle: "Bidang ASBO",
    backdropText: "ASBO",
    fullName: "Bidang Apresiasi Seni Budaya dan Olahraga",
    photoPath: "/images/pengurus/bidang-asbo.png",
    accent: "mint",
    ketuaBidang: "Ketua Bidang ASBO",
    sekretarisBidang: "Sekretaris Bidang ASBO",
    anggota: [
      "Anggota Bidang ASBO 1",
      "Anggota Bidang ASBO 2",
      "Anggota Bidang ASBO 3",
    ],
    fokusGerakan:
      "Menjadi ruang ekspresi bakat seni, pelestarian budaya positif, dan sportivitas olahraga bagi seluruh kader pelajar.",
    programUnggulan: [
      "Pekan Olahraga & Seni Pelajar (ASBO Fest)",
      "Panggung Ekspresi Musik & Sastra Pelajar",
      "Turnamen Olahraga Antar Pimpinan Cabang",
    ],
  },
  {
    id: "bidang-pkk",
    order: "06",
    shortTitle: "Bidang PKK",
    backdropText: "PKK",
    fullName: "Bidang Pengembangan Kreativitas dan Kewirausahaan",
    photoPath: "/images/pengurus/bidang-pkk.png",
    accent: "sky",
    ketuaBidang: "Ketua Bidang PKK",
    sekretarisBidang: "Sekretaris Bidang PKK",
    anggota: [
      "Anggota Bidang PKK 1",
      "Anggota Bidang PKK 2",
      "Anggota Bidang PKK 3",
    ],
    fokusGerakan:
      "Menumbuhkan jiwa kemandirian ekonomi, kreativitas produk lokal, dan semangat sociopreneurship sejak bangku sekolah.",
    programUnggulan: [
      "Pelatihan Wirausaha Muda & Manajemen Brand Pelajar",
      "Bazar Karya Kreatif Pelajar Muhammadiyah",
      "Pengembangan Merchandise Resmi PD IPM Pemalang",
    ],
  },
  {
    id: "bidang-ti",
    order: "07",
    shortTitle: "Bidang TI",
    backdropText: "TI",
    fullName: "Bidang Teknologi Informasi",
    photoPath: "/images/pengurus/bidang-ti.png",
    accent: "blue",
    ketuaBidang: "Ketua Bidang TI",
    sekretarisBidang: "Sekretaris Bidang TI",
    anggota: [
      "Anggota Bidang TI 1",
      "Anggota Bidang TI 2",
      "Anggota Bidang TI 3",
    ],
    fokusGerakan:
      "Mengawal transformasi digital organisasi, media kreatif, publikasi visual, dan literasi keamanan digital pelajar.",
    programUnggulan: [
      "Pengelolaan Portal Digital & Media Sosial PD IPM Pemalang",
      "Kelas Desain Grafis, Videografi & Konten Kreatif",
      "Kampanye Etika & Keamanan Ruang Digital Pelajar",
    ],
  },
  {
    id: "bidang-lh",
    order: "08",
    shortTitle: "Bidang LH",
    backdropText: "LH",
    fullName: "Bidang Lingkungan Hidup",
    photoPath: "/images/pengurus/bidang-lh.png",
    accent: "mint",
    ketuaBidang: "Ketua Bidang LH",
    sekretarisBidang: "Sekretaris Bidang LH",
    anggota: [
      "Anggota Bidang LH 1",
      "Anggota Bidang LH 2",
      "Anggota Bidang LH 3",
    ],
    fokusGerakan:
      "Membangun kesadaran ekologis dan aksi nyata pelajar dalam merawat kelestarian alam dan lingkungan sekolah di Pemalang.",
    programUnggulan: [
      "Gerakan Sekolah Minim Sampah & Tumbler Pelajar",
      "Aksi Hijau Penanaman Pohon & Peduli Pesisir",
      "Edukasi Gaya Hidup Ramah Lingkungan",
    ],
  },
];