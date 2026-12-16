export type EventStatus = "UPCOMING" | "ONGOING" | "COMPLETED";

export type EventAccent = "sky" | "mint" | "blue";

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  bidang: string;
  status: EventStatus;
  dayNumber: string;
  monthShort: string;
  year: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  participantsTarget: string;
  summary: string;
  rundownHighlights: string[];
  accent: EventAccent;
}

export const EVENT_STATUS_META: Record<
  EventStatus,
  {
    label: string;
    badgeBg: string;
    dotColor: string;
  }
> = {
  UPCOMING: {
    label: "Akan Datang",
    badgeBg: "bg-brand-mint text-[#0c4a6e] border-[#0c4a6e]",
    dotColor: "bg-emerald-600",
  },
  ONGOING: {
    label: "Sedang Berlangsung",
    badgeBg: "bg-amber-300 text-[#0c4a6e] border-[#0c4a6e]",
    dotColor: "bg-amber-600",
  },
  COMPLETED: {
    label: "Selesai",
    badgeBg: "bg-slate-200 text-slate-700 border-slate-400",
    dotColor: "bg-slate-500",
  },
};

export const EVENTS_DATA: EventItem[] = [
  {
    id: "evt-01",
    title: "Pelatihan Kader Taruna Melati II (PKTM II) Pemalang",
    slug: "pelatihan-kader-taruna-melati-2-pemalang",
    bidang: "Bidang Perkaderan",
    status: "UPCOMING",
    dayNumber: "24",
    monthShort: "DES",
    year: "2026",
    dateLabel: "24–27 Desember 2026",
    timeLabel: "08.00 WIB – Selesai",
    location: "Komplek Perguruan Muhammadiyah Pemalang",
    participantsTarget: "Utusan Pimpinan Cabang & Ranting se-Kab. Pemalang",
    summary:
      "Pengkaderan tingkat menengah untuk mencetak pimpinan cabang dan ranting yang matang secara ideologi, kepemimpinan, dan manajemen gerakan.",
    rundownHighlights: [
      "Stadium Generale & Penguatan Ideologi Pelajar Berkemajuan",
      "Lokakarya Manajemen Konflik & Kepemimpinan Organisasi",
      "Rencana Tindak Lanjut (RTL) Gerakan Cabang & Ranting",
    ],
    accent: "blue",
  },
  {
    id: "evt-02",
    title: "Rapat Kerja Daerah (Rakerda) & Konsolidasi PC",
    slug: "rakerda-konsolidasi-pc-pemalang",
    bidang: "Bidang Organisasi",
    status: "UPCOMING",
    dayNumber: "10",
    monthShort: "JAN",
    year: "2027",
    dateLabel: "10 Januari 2027",
    timeLabel: "08.30 – 15.30 WIB",
    location: "Gedung Dakwah Muhammadiyah Kab. Pemalang",
    participantsTarget: "Seluruh Personel PD IPM & Ketua/Sekretaris PC se-Pemalang",
    summary:
      "Penyelarasan kalender program kerja 8 bidang PD IPM Pemalang bersama seluruh Pimpinan Cabang agar gerakan berjalan harmonis dan terukur.",
    rundownHighlights: [
      "Sidang Pleno Pemaparan Program Kerja 8 Bidang",
      "Sinkronisasi Jadwal Turba & Pendampingan Ranting",
      "Penetapan Kalender Gerakan #PelajarHarmoni 2027",
    ],
    accent: "sky",
  },
  {
    id: "evt-03",
    title: "Kelas Desain & Literasi Digital Pelajar Harmoni",
    slug: "kelas-desain-literasi-digital-pelajar-harmoni",
    bidang: "Bidang TI",
    status: "UPCOMING",
    dayNumber: "18",
    monthShort: "JAN",
    year: "2027",
    dateLabel: "18 Januari 2027",
    timeLabel: "09.00 – 14.00 WIB",
    location: "Aula SMK Muhammadiyah Pemalang",
    participantsTarget: "Tim Media PC & PR IPM se-Kabupaten Pemalang",
    summary:
      "Pelatihan praktik desain publikasi organisasi, jurnalisme pelajar, dan keamanan ruang digital untuk mengoptimalkan syiar di media sosial.",
    rundownHighlights: [
      "Bedah Identitas Visual & Tata Letak Publikasi Organisasi",
      "Praktik Produksi Konten Video Singkat Edukatif",
      "Etika Bermedia Sosial & Literasi Keamanan Digital",
    ],
    accent: "mint",
  },
  {
    id: "evt-04",
    title: "Kajian Pelajar Harmoni & Lapak Baca Ranting",
    slug: "kajian-pelajar-harmoni-lapak-baca-ranting",
    bidang: "Bidang KDI",
    status: "ONGOING",
    dayNumber: "14",
    monthShort: "DES",
    year: "2026",
    dateLabel: "Setiap Ahad Pekan ke-2 & ke-4",
    timeLabel: "08.30 – 11.30 WIB",
    location: "Taman Kota & Ranting Sekolah Bergilir",
    participantsTarget: "Pelajar SMA/SMK/MA & Masyarakat Umum",
    summary:
      "Ruang ngaji santai yang dipadukan dengan lapak baca buku gratis untuk menumbuhkan semangat spiritualitas sekaligus budaya literasi pelajar.",
    rundownHighlights: [
      "Kajian Tematik Remaja & Akhlak Pelajar",
      "Lapak Baca Gratis & Diskusi Buku Pilihan",
      "Sesi Akustik & Berbagi Gagasan Kader",
    ],
    accent: "mint",
  },
  {
    id: "evt-05",
    title: "Gerakan Sekolah Minim Sampah & Aksi Hijau Pesisir",
    slug: "gerakan-sekolah-minim-sampah-aksi-hijau",
    bidang: "Bidang LH",
    status: "COMPLETED",
    dayNumber: "29",
    monthShort: "NOV",
    year: "2026",
    dateLabel: "29 November 2026",
    timeLabel: "07.00 – 12.00 WIB",
    location: "Kawasan Pesisir Widuri, Pemalang",
    participantsTarget: "150+ Kader Pelajar & Relawan Lingkungan",
    summary:
      "Aksi nyata kepedulian ekologis pelajar Muhammadiyah Pemalang melalui bersih pantai, edukasi pemilahan sampah, dan kampanye bawa tumbler.",
    rundownHighlights: [
      "Aksi Bersih Kawasan Pesisir & Pemilahan Sampah Plastik",
      "Edukasi Pengurangan Sampah Sekali Pakai di Sekolah",
      "Deklarasi Pelajar Peduli Lingkungan Pemalang",
    ],
    accent: "sky",
  },
  {
    id: "evt-06",
    title: "Pelantikan & Rapat Pimpinan Daerah PD IPM Pemalang",
    slug: "pelantikan-rapimda-pd-ipm-pemalang",
    bidang: "Bidang Organisasi",
    status: "COMPLETED",
    dayNumber: "15",
    monthShort: "NOV",
    year: "2026",
    dateLabel: "15 November 2026",
    timeLabel: "08.00 – 14.00 WIB",
    location: "Pendopo Kabupaten / Gedung Dakwah Muhammadiyah Pemalang",
    participantsTarget: "Jajaran Pengurus PD IPM, PDM, Ortom, & Tamu Undangan",
    summary:
      "Seremonial pelantikan resmi jajaran PD IPM Kabupaten Pemalang Periode 2026–2028 yang menandai dimulainya gerak kolaborasi #PelajarHarmoni.",
    rundownHighlights: [
      "Prosesi Pelantikan Pimpinan Daerah Periode 2026–2028",
      "Pidato Iftitah Ketua Umum PD IPM Pemalang",
      "Dialog Kepemudaan Bersama Tokoh Daerah",
    ],
    accent: "blue",
  },
];