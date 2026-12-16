import { GreetingPillar } from "@/features/home/data/home-mock";

export interface HistoryMilestone {
  id: string;
  era: string;
  title: string;
  summary: string;
  highlight: string;
}

export interface MissionItem {
  number: string;
  title: string;
  description: string;
  accent: "sky" | "mint" | "blue";
}

export interface CoreValueItem {
  id: string;
  title: string;
  shortDesc: string;
  detail: string;
}

export const ORGANIZATION_PROFILE = {
  shortName: "PD IPM Pemalang",
  officialName: "Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Pemalang",
  period: "Periode 2025–2027",
  tagline: "#PelajarHarmoni",
  motto: "Nuun Walqolami Wamaa Yasthuruun",
  mottoMeaning: "Demi pena dan apa yang mereka tuliskan (QS. Al-Qalam: 1)",
  foundedNational: "18 Juli 1961 (5 Shafar 1381 H)",
  logoPath: "/images/brand/logo-ipm.png",
  address: "Gedung Dakwah Muhammadiyah Kab. Pemalang, Jawa Tengah",
  email: "pdipmpemalang@gmail.com",
  greetingStickerTop: "PELAJAR HARMONI",
  greetingIntro:
    "Website resmi ini hadir sebagai ruang informasi terbuka, dokumentasi gerak, dan rumah kolaborasi bagi seluruh pelajar Muhammadiyah di Kabupaten Pemalang.",
  greetingQuote:
    "Pelajar Harmoni hadir untuk membangun generasi yang ==unggul dalam ilmu==, ==harmonis dalam gerak==, dan ==berani berkarya untuk Pemalang==. Semangat itu yang kami bawa dalam kepemimpinan periode 2025–2027.",
  greetingPillars: [
    {
      id: "ilmu",
      label: "Unggul di ilmu",
      detail:
        "Mendorong tradisi literasi, diskusi kritis, dan prestasi akademik maupun non-akademik pelajar Pemalang.",
      variant: "light",
    },
    {
      id: "gerak",
      label: "Harmonis di gerak",
      detail:
        "Menyatukan langkah Pimpinan Daerah, Cabang, hingga Ranting dalam kolaborasi yang hangat dan solid.",
      variant: "blue",
    },
    {
      id: "karya",
      label: "Karya buat Pemalang",
      detail:
        "Hadir memberi dampak nyata melalui dakwah kreatif, kepedulian sosial, dan aksi ramah lingkungan.",
      variant: "mint",
    },
  ] as GreetingPillar[],
  historyIntro: [
    "Ikatan Pelajar Muhammadiyah (IPM) merupakan organisasi otonom Muhammadiyah yang berdiri sejak 18 Juli 1961 sebagai wadah dakwah, pengkaderan, dan pengembangan potensi pelajar Islam berkemajuan.",
    "Di Kabupaten Pemalang, Pimpinan Daerah Ikatan Pelajar Muhammadiyah (PD IPM) Pemalang tumbuh beriringan dengan berkembangnya sekolah-sekolah Muhammadiyah dan semangat kader pelajar di tingkat kecamatan (PC) hingga sekolah dan desa (PR).",
    "Memasuki periode 2025–2027, PD IPM Pemalang mengusung gagasan #PelajarHarmoni — menghadirkan gerakan pelajar yang hangat, kolaboratif, adaptif terhadap teknologi, serta tetap berakar kuat pada nilai keislaman dan keilmuan.",
  ],
  vision:
    "Terwujudnya pelajar Kabupaten Pemalang yang berilmu, berakhlak mulia, kreatif, dan harmonis dalam kolaborasi gerakan untuk kemajuan umat serta daerah.",
  missions: [
    {
      number: "01",
      title: "Penguatan Sistem Perkaderan & Organisasi",
      description:
        "Menghidupkan tata kelola organisasi yang tertib serta perkaderan berjenjang dari ranting, cabang, hingga daerah.",
      accent: "blue",
    },
    {
      number: "02",
      title: "Dakwah Pelajar yang Ramah & Kontekstual",
      description:
        "Menghadirkan ruang kajian keislaman yang segar, membumi, dan dekat dengan keseharian pelajar masa kini.",
      accent: "mint",
    },
    {
      number: "03",
      title: "Budaya Literasi, Keilmuan & Ruang Digital",
      description:
        "Mendorong gerakan membaca, menulis, riset pelajar, serta pemanfaatan media dan teknologi informasi secara kreatif.",
      accent: "sky",
    },
    {
      number: "04",
      title: "Pengembangan Bakat, Apresiasi & Kepedulian",
      description:
        "Memfasilitasi minat seni, budaya, olahraga, kewirausahaan pelajar, sekaligus aksi nyata kepedulian lingkungan hidup.",
      accent: "mint",
    },
  ] as MissionItem[],
  milestones: [
    {
      id: "era-1",
      era: "Fondasi Gerakan",
      title: "Tumbuhnya Ranting Pelajar di Sekolah Muhammadiyah Pemalang",
      summary:
        "Gerakan pelajar Muhammadiyah mulai mengakar lewat kegiatan pengajian remaja, kepanduan, dan pembinaan siswa di sekolah-sekolah Muhammadiyah Pemalang.",
      highlight:
        "Menjadi cikal bakal lahirnya jaringan Pimpinan Ranting dan Pimpinan Cabang di berbagai kecamatan.",
    },
    {
      id: "era-2",
      era: "Konsolidasi Daerah",
      title: "Penguatan Perkaderan Taruna Melati & Jejaring Cabang",
      summary:
        "PD IPM Pemalang menata sistem perkaderan formal (PKTM I & II) serta memperluas sinergi antar-kecamatan dari wilayah pesisir hingga pegunungan selatan.",
      highlight:
        "Melahirkan generasi pimpinan pelajar yang aktif mengisi ruang pendidikan dan sosial masyarakat.",
    },
    {
      id: "era-3",
      era: "Era 2025–2027",
      title: "Transformasi Digital & Semangat #PelajarHarmoni",
      summary:
        "Fokus pada kolaborasi lintas 8 bidang, keterbukaan informasi melalui portal digital resmi, serta pendampingan kreatif bagi seluruh PC dan PR se-Pemalang.",
      highlight:
        "Menjadikan IPM Pemalang sebagai ruang aman, inklusif, dan progresif untuk berkarya.",
    },
  ] as HistoryMilestone[],
  coreValues: [
    {
      id: "val-1",
      title: "3T (Tertib Ibadah, Belajar, Berorganisasi)",
      shortDesc: "Karakter dasar kader pelajar Muhammadiyah.",
      detail:
        "Menjaga keseimbangan antara kedekatan spiritual, ketekunan menuntut ilmu di sekolah, serta tanggung jawab dalam amanah organisasi.",
    },
    {
      id: "val-2",
      title: "Kolaborasi Lintas Bidang",
      shortDesc: "Sinergi 8 bidang kerja yang saling menguatkan.",
      detail:
        "Organisasi, Perkaderan, KDI, PIP, ASBO, PKK, TI, dan LH bergerak serempak agar setiap program terasa langsung manfaatnya di tingkat ranting.",
    },
    {
      id: "val-3",
      title: "Kreatif & Adaptif",
      shortDesc: "Menjawab tantangan zaman pelajar masa kini.",
      detail:
        "Mengemas dakwah, literasi, dan kepedulian sosial dengan pendekatan visual, digital, serta kegiatan yang relevan dengan dunia pelajar.",
    },
  ] as CoreValueItem[],
};