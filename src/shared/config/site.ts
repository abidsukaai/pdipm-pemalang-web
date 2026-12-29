export interface NavSubItem {
  label: string;
  href: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavSubItem[];
}

export const SITE_CONFIG = {
  name: "PD IPM Pemalang",
  fullName: "Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Pemalang",
  tagline: "Pelajar Harmoni",
  period: "Periode 2026–2028",
  address: "Gedung Dakwah Muhammadiyah Kab. Pemalang, Jawa Tengah",
  email: "pdipmpemalang@gmail.com",
  instagram: "https://instagram.com/ipm.pemalang",
  tiktok: "https://tiktok.com/@ipmpemalang",
  youtube: "https://youtube.com/@pdipmpemalang",
} as const;

export const NAV_LINKS: NavItem[] = [
  { label: "Beranda", href: "/" },
  {
    label: "Profil",
    href: "/profil",
    children: [
      {
        label: "Profil Organisasi",
        href: "/profil/organisasi",
      },
      {
        label: "Struktur Pimpinan Daerah",
        href: "/profil/struktur",
      },
    ],
  },
  { label: "Kegiatan", href: "/kegiatan" },
  { label: "Berita", href: "/berita" },
  { label: "Perpustakaan", href: "/perpustakaan" },
  { label: "Galeri", href: "/galeri" },
  { label: "Data PC & PR", href: "/pc-pr" },
];
