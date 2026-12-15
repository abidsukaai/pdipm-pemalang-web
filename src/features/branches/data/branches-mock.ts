export type SubRegion = "Sub Timur" | "Sub Tengah" | "Sub Selatan";

export type RantingBaseType = "Sekolah" | "Desa";

export interface OfficerProfile {
  role: "Ketua" | "Sekretaris" | "Bendahara";
  name: string;
  photoPath?: string;
}

export interface RantingItem {
  id: string;
  name: string;
  baseType: RantingBaseType;
  period: string;
  address: string;
  whatsapp?: string;
  pengurusUmum: OfficerProfile[];
  catatanSingkat?: string;
}

export interface CabangItem {
  id: string;
  name: string;
  kecamatan: string;
  sub: SubRegion;
  status: "Aktif" | "Konsolidasi";
  sekretariat: string;
  whatsapp: string;
  skNumber: string;
  skPeriod: string;
  skFileUrl?: string;
  bph: OfficerProfile[];
  rantings: RantingItem[];
}

/** Menghasilkan 2 huruf inisial nama otomatis jika foto belum diunggah */
export function getBranchInitials(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9\s]/g, "").trim();
  if (!cleaned) return "IP";
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const CABANG_DATA: CabangItem[] = [
  {
    id: "pc-pemalang",
    name: "PC IPM Pemalang Kota",
    kecamatan: "Kecamatan Pemalang",
    sub: "Sub Tengah",
    status: "Aktif",
    sekretariat: "Gedung Dakwah Muhammadiyah Pemalang Kota, Kab. Pemalang",
    whatsapp: "6281234567801",
    skNumber: "001-KEP/B.1-XIII/PD IPM-PML/2025",
    skPeriod: "Periode 2025–2027",
    bph: [
      {
        role: "Ketua",
        name: "Muhammad Rizki Pratama",
        photoPath: "/images/pc/pemalang-ketua.png",
      },
      {
        role: "Sekretaris",
        name: "Naila Azkia Rahmawati",
        photoPath: "/images/pc/pemalang-sekretaris.png",
      },
      {
        role: "Bendahara",
        name: "Siti Rahma Aulia",
        photoPath: "/images/pc/pemalang-bendahara.png",
      },
    ],
    rantings: [
      {
        id: "pr-smam-1-pml",
        name: "PR IPM SMA Muhammadiyah 1 Pemalang",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Jl. Dr. Cipto Mangunkusumo, Pemalang",
        whatsapp: "6281234567811",
        catatanSingkat:
          "Aktif dalam program literasi sekolah, kajian rutin Jumat, dan ekstrakurikuler kepemimpinan.",
        pengurusUmum: [
          {
            role: "Ketua",
            name: "Fajar Ramadhan",
            photoPath: "/images/pr/smam1-ketua.png",
          },
          {
            role: "Sekretaris",
            name: "Aisyah Nurul Hidayah",
            photoPath: "/images/pr/smam1-sekretaris.png",
          },
          {
            role: "Bendahara",
            name: "Salma Khairani",
            photoPath: "/images/pr/smam1-bendahara.png",
          },
        ],
      },
      {
        id: "pr-smkm-1-pml",
        name: "PR IPM SMK Muhammadiyah 1 Pemalang",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Jl. Dr. Cipto Mangunkusumo No. 8, Pemalang",
        whatsapp: "6281234567812",
        catatanSingkat:
          "Fokus pada penguatan media kreatif pelajar, kewirausahaan siswa, dan dakwah digital.",
        pengurusUmum: [
          { role: "Ketua", name: "Dimas Arya Saputra" },
          { role: "Sekretaris", name: "Putri Amalia" },
          { role: "Bendahara", name: "Rina Febrianti" },
        ],
      },
      {
        id: "pr-smpm-1-pml",
        name: "PR IPM SMP Muhammadiyah 1 Pemalang",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Komplek Perguruan Muhammadiyah Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Rafi Al-Farizi" },
          { role: "Sekretaris", name: "Zahra Salsabila" },
          { role: "Bendahara", name: "Nabila Oktaviani" },
        ],
      },
      {
        id: "pr-pelutan",
        name: "PR IPM Kelurahan Pelutan",
        baseType: "Desa",
        period: "Periode 2025–2027",
        address: "Masjid Al-Ikhlas Pelutan, Kec. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Ilham Maulana" },
          { role: "Sekretaris", name: "Firda Khasanah" },
          { role: "Bendahara", name: "Tika Wulandari" },
        ],
      },
    ],
  },
  {
    id: "pc-taman",
    name: "PC IPM Taman",
    kecamatan: "Kecamatan Taman",
    sub: "Sub Tengah",
    status: "Aktif",
    sekretariat: "Gedung Dakwah Muhammadiyah Kec. Taman, Pemalang",
    whatsapp: "6281234567802",
    skNumber: "002-KEP/B.1-XIII/PD IPM-PML/2025",
    skPeriod: "Periode 2025–2027",
    bph: [
      { role: "Ketua", name: "Hafidz Nur Rahman" },
      { role: "Sekretaris", name: "Annisa Fitriani" },
      { role: "Bendahara", name: "Dewi Sartika" },
    ],
    rantings: [
      {
        id: "pr-smpm-2-taman",
        name: "PR IPM SMP Muhammadiyah 2 Taman",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Taman, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Bayu Setiawan" },
          { role: "Sekretaris", name: "Keysha Ramadhani" },
          { role: "Bendahara", name: "Laila Mufidah" },
        ],
      },
      {
        id: "pr-banjardawa",
        name: "PR IPM Desa Banjardawa",
        baseType: "Desa",
        period: "Periode 2025–2027",
        address: "Desa Banjardawa, Kec. Taman",
        pengurusUmum: [
          { role: "Ketua", name: "Taufik Hidayat" },
          { role: "Sekretaris", name: "Sinta Rahayu" },
          { role: "Bendahara", name: "Nisa Azzahra" },
        ],
      },
      {
        id: "pr-wanarejan",
        name: "PR IPM Desa Wanarejan",
        baseType: "Desa",
        period: "Periode 2025–2027",
        address: "Desa Wanarejan, Kec. Taman",
        pengurusUmum: [
          { role: "Ketua", name: "Arif Budiman" },
          { role: "Sekretaris", name: "Mila Anggraini" },
          { role: "Bendahara", name: "Wulan Permata" },
        ],
      },
    ],
  },
  {
    id: "pc-petarukan",
    name: "PC IPM Petarukan",
    kecamatan: "Kecamatan Petarukan",
    sub: "Sub Timur",
    status: "Aktif",
    sekretariat: "Komplek Perguruan Muhammadiyah Petarukan, Pemalang",
    whatsapp: "6281234567803",
    skNumber: "003-KEP/B.1-XIII/PD IPM-PML/2025",
    skPeriod: "Periode 2025–2027",
    bph: [
      { role: "Ketua", name: "Wildan Al-Ghifari" },
      { role: "Sekretaris", name: "Salsa Nabila Putri" },
      { role: "Bendahara", name: "Ayu Lestari" },
    ],
    rantings: [
      {
        id: "pr-smam-2-petarukan",
        name: "PR IPM SMA Muhammadiyah 2 Pemalang (Petarukan)",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Jl. Raya Petarukan, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Naufal Dzaki" },
          { role: "Sekretaris", name: "Rania Safitri" },
          { role: "Bendahara", name: "Melati Kusuma" },
        ],
      },
      {
        id: "pr-smkm-5-petarukan",
        name: "PR IPM SMK Muhammadiyah 5 Petarukan",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Petarukan, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Gilang Ramadhan" },
          { role: "Sekretaris", name: "Vina Nur Azizah" },
          { role: "Bendahara", name: "Intan Cahyani" },
        ],
      },
      {
        id: "pr-smpm-4-petarukan",
        name: "PR IPM SMP Muhammadiyah 4 Petarukan",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Petarukan, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Daffa Pratama" },
          { role: "Sekretaris", name: "Cinta Aulia" },
          { role: "Bendahara", name: "Hana Salsabila" },
        ],
      },
    ],
  },
  {
    id: "pc-comal",
    name: "PC IPM Comal",
    kecamatan: "Kecamatan Comal",
    sub: "Sub Timur",
    status: "Aktif",
    sekretariat: "Gedung Dakwah Muhammadiyah Comal, Kab. Pemalang",
    whatsapp: "6281234567804",
    skNumber: "004-KEP/B.1-XIII/PD IPM-PML/2025",
    skPeriod: "Periode 2025–2027",
    bph: [
      { role: "Ketua", name: "Akbar Syarifuddin" },
      { role: "Sekretaris", name: "Tiara Kusuma Dewi" },
      { role: "Bendahara", name: "Nadia Rahma" },
    ],
    rantings: [
      {
        id: "pr-smkm-3-comal",
        name: "PR IPM SMK Muhammadiyah 3 Comal",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Comal, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Yusuf Ibrahim" },
          { role: "Sekretaris", name: "Maya Sari" },
          { role: "Bendahara", name: "Fitri Handayani" },
        ],
      },
      {
        id: "pr-smpm-5-comal",
        name: "PR IPM SMP Muhammadiyah 5 Comal",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Comal, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Alif Firmansyah" },
          { role: "Sekretaris", name: "Nayla Putri" },
          { role: "Bendahara", name: "Sifa Azzahra" },
        ],
      },
      {
        id: "pr-purwoharjo",
        name: "PR IPM Kelurahan Purwoharjo",
        baseType: "Desa",
        period: "Periode 2025–2027",
        address: "Kelurahan Purwoharjo, Kec. Comal",
        pengurusUmum: [
          { role: "Ketua", name: "Dian Saputra" },
          { role: "Sekretaris", name: "Elisa Rahma" },
          { role: "Bendahara", name: "Winda Lestari" },
        ],
      },
    ],
  },
  {
    id: "pc-randudongkal",
    name: "PC IPM Randudongkal",
    kecamatan: "Kecamatan Randudongkal",
    sub: "Sub Selatan",
    status: "Aktif",
    sekretariat: "Gedung Dakwah Muhammadiyah Randudongkal, Pemalang",
    whatsapp: "6281234567805",
    skNumber: "005-KEP/B.1-XIII/PD IPM-PML/2025",
    skPeriod: "Periode 2025–2027",
    bph: [
      { role: "Ketua", name: "Galih Pramudya" },
      { role: "Sekretaris", name: "Lutfiana Sari" },
      { role: "Bendahara", name: "Shinta Dewi" },
    ],
    rantings: [
      {
        id: "pr-smkm-2-randudongkal",
        name: "PR IPM SMK Muhammadiyah 2 Randudongkal",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Jl. Raya Randudongkal, Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Yoga Pratama" },
          { role: "Sekretaris", name: "Aulia Rahma" },
          { role: "Bendahara", name: "Novianti Putri" },
        ],
      },
      {
        id: "pr-smpm-3-randudongkal",
        name: "PR IPM SMP Muhammadiyah 3 Randudongkal",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Randudongkal, Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Faiz Abdillah" },
          { role: "Sekretaris", name: "Safira Azka" },
          { role: "Bendahara", name: "Dina Oktavia" },
        ],
      },
    ],
  },
  {
    id: "pc-moga",
    name: "PC IPM Moga",
    kecamatan: "Kecamatan Moga",
    sub: "Sub Selatan",
    status: "Aktif",
    sekretariat: "Komplek Perguruan Muhammadiyah Moga, Pemalang",
    whatsapp: "6281234567806",
    skNumber: "006-KEP/B.1-XIII/PD IPM-PML/2025",
    skPeriod: "Periode 2025–2027",
    bph: [
      { role: "Ketua", name: "Zidan Al-Mubarok" },
      { role: "Sekretaris", name: "Rahma Khairunnisa" },
      { role: "Bendahara", name: "Indah Permatasari" },
    ],
    rantings: [
      {
        id: "pr-smam-3-moga",
        name: "PR IPM SMA Muhammadiyah 3 Moga",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Moga, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Rasyid Ridho" },
          { role: "Sekretaris", name: "Nabila Azzahra" },
          { role: "Bendahara", name: "Siti Aisyah" },
        ],
      },
      {
        id: "pr-smkm-4-moga",
        name: "PR IPM SMK Muhammadiyah 4 Moga",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Moga, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Andika Saputra" },
          { role: "Sekretaris", name: "Lina Marlina" },
          { role: "Bendahara", name: "Ratna Dewi" },
        ],
      },
    ],
  },
  {
    id: "pc-ulujami",
    name: "PC IPM Ulujami",
    kecamatan: "Kecamatan Ulujami",
    sub: "Sub Timur",
    status: "Aktif",
    sekretariat: "Komplek Perguruan Muhammadiyah Ulujami, Pemalang",
    whatsapp: "6281234567807",
    skNumber: "007-KEP/B.1-XIII/PD IPM-PML/2025",
    skPeriod: "Periode 2025–2027",
    bph: [
      { role: "Ketua", name: "Bintang Ramadhan" },
      { role: "Sekretaris", name: "Siti Nurhaliza" },
      { role: "Bendahara", name: "Kurniawati" },
    ],
    rantings: [
      {
        id: "pr-smkm-7-ulujami",
        name: "PR IPM SMK Muhammadiyah 7 Ulujami",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Ulujami, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Hendra Wijaya" },
          { role: "Sekretaris", name: "Dwi Lestari" },
          { role: "Bendahara", name: "Mega Putri" },
        ],
      },
      {
        id: "pr-smpm-8-ulujami",
        name: "PR IPM SMP Muhammadiyah 8 Ulujami",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Ulujami, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Aditya Nugraha" },
          { role: "Sekretaris", name: "Nadia Safira" },
          { role: "Bendahara", name: "Alya Putri" },
        ],
      },
    ],
  },
  {
    id: "pc-belik",
    name: "PC IPM Belik",
    kecamatan: "Kecamatan Belik",
    sub: "Sub Selatan",
    status: "Aktif",
    sekretariat: "Gedung Dakwah Muhammadiyah Belik, Pemalang",
    whatsapp: "6281234567808",
    skNumber: "008-KEP/B.1-XIII/PD IPM-PML/2025",
    skPeriod: "Periode 2025–2027",
    bph: [
      { role: "Ketua", name: "Faisal Akbar" },
      { role: "Sekretaris", name: "Aulia Zahra" },
      { role: "Bendahara", name: "Eka Yuliana" },
    ],
    rantings: [
      {
        id: "pr-smkm-belik",
        name: "PR IPM SMK Muhammadiyah Belik",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Belik, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Wahyu Hidayat" },
          { role: "Sekretaris", name: "Risma Aulia" },
          { role: "Bendahara", name: "Anisa Rahma" },
        ],
      },
      {
        id: "pr-smpm-belik",
        name: "PR IPM SMP Muhammadiyah Belik",
        baseType: "Sekolah",
        period: "Periode 2025–2026",
        address: "Kecamatan Belik, Kab. Pemalang",
        pengurusUmum: [
          { role: "Ketua", name: "Irfan Maulana" },
          { role: "Sekretaris", name: "Silvia Putri" },
          { role: "Bendahara", name: "Tasya Kamila" },
        ],
      },
    ],
  },
];