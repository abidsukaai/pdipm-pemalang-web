import type { UserRole } from "@prisma/client";

export type AppZone = "admin" | "ketum" | "internal";

export type InternalModuleKey =
  | "proker"
  | "disposisi"
  | "arsip"
  | "kas"
  | "kader"
  | "division_records";

export type CmsSectionKey =
  | "news"
  | "events"
  | "gallery"
  | "structure"
  | "branches"
  | "profile"
  | "library";

export type UploadFolderKey =
  | "galeri"
  | "pengurus"
  | "pc"
  | "pr"
  | "berita"
  | "brand"
  | "perpustakaan";

export interface DivisionRecordMeta {
  recordType: string;
  menuLabel: string;
  heading: string;
  subtitle: string;
  itemPlaceholder: string;
  statusOptions: string[];
}

export interface RoleMetadata {
  role: UserRole;
  label: string;
  shortLabel: string;
  zone: AppZone;
  defaultRoute: string;
  allowedModules: InternalModuleKey[];
  cmsSections: CmsSectionKey[];
  uploadFolders: UploadFolderKey[];
  canManageMeetings: boolean;
  divisionRecord?: DivisionRecordMeta;
}

export const ROLE_META: Record<UserRole, RoleMetadata> = {
  SUPER_ADMIN: {
    role: "SUPER_ADMIN",
    label: "Admin Utama",
    shortLabel: "Super Admin",
    zone: "admin",
    defaultRoute: "/admin",
    allowedModules: [
      "proker",
      "disposisi",
      "arsip",
      "kas",
      "kader",
      "division_records",
    ],
    cmsSections: [
      "news",
      "events",
      "gallery",
      "structure",
      "branches",
      "profile",
      "library",
    ],
    uploadFolders: [
      "galeri",
      "pengurus",
      "pc",
      "pr",
      "berita",
      "brand",
      "perpustakaan",
    ],
    canManageMeetings: true,
  },
  KETUA_UMUM: {
    role: "KETUA_UMUM",
    label: "Ketua Umum",
    shortLabel: "Ketum",
    zone: "ketum",
    defaultRoute: "/ketum",
    allowedModules: [
      "proker",
      "disposisi",
      "arsip",
      "kas",
      "kader",
      "division_records",
    ],
    cmsSections: [],
    uploadFolders: [],
    canManageMeetings: false,
  },
  SEKRETARIS_UMUM: {
    role: "SEKRETARIS_UMUM",
    label: "Sekretaris Umum",
    shortLabel: "Sekum",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "arsip"],
    cmsSections: [],
    uploadFolders: [],
    canManageMeetings: false,
  },
  BENDAHARA_1: {
    role: "BENDAHARA_1",
    label: "Bendahara 1",
    shortLabel: "Bendahara 1",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "kas"],
    cmsSections: [],
    uploadFolders: [],
    canManageMeetings: false,
  },
  BENDAHARA_2: {
    role: "BENDAHARA_2",
    label: "Bendahara 2",
    shortLabel: "Bendahara 2",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "kas"],
    cmsSections: [],
    uploadFolders: [],
    canManageMeetings: false,
  },
  BIDANG_ORGANISASI: {
    role: "BIDANG_ORGANISASI",
    label: "Bidang Organisasi",
    shortLabel: "Organisasi",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "division_records"],
    cmsSections: ["events", "branches"],
    uploadFolders: ["pc", "pr"],
    canManageMeetings: true,
    divisionRecord: {
      recordType: "MONITORING_PC",
      menuLabel: "Monitoring PC & PR",
      heading: "Monitoring Keaktifan Cabang & Ranting",
      subtitle:
        "Catat status Musycab/Musyran dan jadwal pendampingan PC/PR.",
      itemPlaceholder: "Contoh: Pendampingan Musycab PC IPM Comal",
      statusOptions: [
        "AKTIF",
        "BUTUH_PENDAMPINGAN",
        "SEGERA_MUSYCAB",
        "SELESAI",
      ],
    },
  },
  BIDANG_PERKADERAN: {
    role: "BIDANG_PERKADERAN",
    label: "Bidang Perkaderan",
    shortLabel: "Perkaderan",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "kader"],
    cmsSections: ["branches"],
    uploadFolders: ["pc", "pr"],
    canManageMeetings: false,
  },
  BIDANG_KDI: {
    role: "BIDANG_KDI",
    label: "Bidang KDI",
    shortLabel: "KDI",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "division_records"],
    cmsSections: [],
    uploadFolders: [],
    canManageMeetings: false,
    divisionRecord: {
      recordType: "MATERI_DAKWAH",
      menuLabel: "Bank Materi & Dakwah",
      heading: "Bank Materi Kajian & Jadwal Dakwah Pelajar",
      subtitle:
        "Kelola modul kajian keislaman, daftar pemateri/dai pelajar, dan agenda kajian rutin.",
      itemPlaceholder: "Contoh: Modul Kajian Ramadhan Pelajar Berkemajuan",
      statusOptions: ["SIAP_PAKAI", "TERJADWAL", "SELESAI"],
    },
  },
  BIDANG_PIP: {
    role: "BIDANG_PIP",
    label: "Bidang PIP",
    shortLabel: "PIP",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "division_records"],
    cmsSections: ["library", "news"],
    uploadFolders: ["perpustakaan", "berita"],
    canManageMeetings: false,
    divisionRecord: {
      recordType: "LITERASI_PIP",
      menuLabel: "Repositori Literasi",
      heading: "Repositori Karya Tulis, Riset & Draf Opini",
      subtitle:
        "Himpun naskah kajian ilmu pengetahuan, esai kader, dan draf tulisan untuk publikasi.",
      itemPlaceholder:
        "Contoh: Esai Tantangan Literasi Digital Pelajar Pemalang",
      statusOptions: ["DRAF", "SIAP_TERBIT", "DIPUBLIKASIKAN"],
    },
  },
  BIDANG_ASBO: {
    role: "BIDANG_ASBO",
    label: "Bidang ASBO",
    shortLabel: "ASBO",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "division_records"],
    cmsSections: [],
    uploadFolders: [],
    canManageMeetings: false,
    divisionRecord: {
      recordType: "TALENTA_ASBO",
      menuLabel: "Direktori Bakat & Seni",
      heading: "Direktori Minat Bakat, Komunitas & Event",
      subtitle:
        "Data talenta seni, budaya, olahraga kader dan rencana turnamen/pentas pelajar.",
      itemPlaceholder: "Contoh: Tim Futsal Pelajar PC IPM Pemalang",
      statusOptions: ["AKTIF", "PERSIAPAN_EVENT", "ARSIP"],
    },
  },
  BIDANG_PKK: {
    role: "BIDANG_PKK",
    label: "Bidang PKK",
    shortLabel: "PKK",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "division_records"],
    cmsSections: [],
    uploadFolders: [],
    canManageMeetings: false,
    divisionRecord: {
      recordType: "USAHA_PKK",
      menuLabel: "Unit Usaha & Kreatif",
      heading: "Log Kewirausahaan, Produk & Inkubasi Kreatif",
      subtitle:
        "Kelola program merchandise IPM, pendataan wirausaha muda kader, dan laporan omzet.",
      itemPlaceholder: "Contoh: Pre-Order Kaos Milad IPM Pemalang Batch 1",
      statusOptions: ["BERJALAN", "PRE_ORDER", "TERJUAL_HABIS", "RENCANA"],
    },
  },
  BIDANG_TI: {
    role: "BIDANG_TI",
    label: "Bidang TI",
    shortLabel: "TI & Media",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "division_records"],
    cmsSections: [],
    uploadFolders: [],
    canManageMeetings: false,
    divisionRecord: {
      recordType: "ANTREAN_MEDIA_TI",
      menuLabel: "Kalender & Antrean Media",
      heading: "Kalender Konten & Antrean Desain Publikasi",
      subtitle:
        "Atur jadwal unggah media sosial, pamflet kegiatan bidang, dan aset publikasi digital.",
      itemPlaceholder: "Contoh: Pamflet & Reels Pembukaan Taruna Melati 1",
      statusOptions: ["ANTRIAN", "PROSES_DESAIN", "SIAP_POST", "TAYANG"],
    },
  },
  BIDANG_LH: {
    role: "BIDANG_LH",
    label: "Bidang LH",
    shortLabel: "Lingkungan Hidup",
    zone: "internal",
    defaultRoute: "/internal",
    allowedModules: ["proker", "disposisi", "division_records"],
    cmsSections: [],
    uploadFolders: [],
    canManageMeetings: false,
    divisionRecord: {
      recordType: "AKSI_HIJAU_LH",
      menuLabel: "Log Aksi Hijau",
      heading: "Dokumentasi Aksi Lingkungan & Eco-Ranting",
      subtitle:
        "Catat kegiatan penanaman pohon, pengelolaan sampah pelajar, dan sekolah hijau.",
      itemPlaceholder: "Contoh: Penanaman 200 Mangrove Pesisir Pemalang",
      statusOptions: ["TERJADWAL", "BERJALAN", "SELESAI"],
    },
  },
};

export const ALL_INTERNAL_ROLES: UserRole[] = [
  "SEKRETARIS_UMUM",
  "BENDAHARA_1",
  "BENDAHARA_2",
  "BIDANG_ORGANISASI",
  "BIDANG_PERKADERAN",
  "BIDANG_KDI",
  "BIDANG_PIP",
  "BIDANG_ASBO",
  "BIDANG_PKK",
  "BIDANG_TI",
  "BIDANG_LH",
];

export const BIDANG_ROLES: UserRole[] = [
  "BIDANG_ORGANISASI",
  "BIDANG_PERKADERAN",
  "BIDANG_KDI",
  "BIDANG_PIP",
  "BIDANG_ASBO",
  "BIDANG_PKK",
  "BIDANG_TI",
  "BIDANG_LH",
];

export function getRoleMeta(role: UserRole): RoleMetadata {
  return ROLE_META[role];
}

export function getDefaultRouteForRole(role: UserRole): string {
  return ROLE_META[role]?.defaultRoute ?? "/internal";
}

export function canAccessZone(role: UserRole, zone: AppZone): boolean {
  if (zone === "admin") return role === "SUPER_ADMIN";
  if (zone === "ketum") return role === "KETUA_UMUM" || role === "SUPER_ADMIN";
  if (zone === "internal") {
    return ALL_INTERNAL_ROLES.includes(role);
  }
  return false;
}

export function canAccessInternalModule(
  role: UserRole,
  mod: InternalModuleKey
): boolean {
  return ROLE_META[role]?.allowedModules.includes(mod) ?? false;
}

export function getAllowedCmsSections(role: UserRole): CmsSectionKey[] {
  return ROLE_META[role]?.cmsSections ?? [];
}

export function canAccessCmsSection(
  role: UserRole,
  section: CmsSectionKey
): boolean {
  return ROLE_META[role]?.cmsSections.includes(section) ?? false;
}

export function canUploadToFolder(role: UserRole, folder: string): boolean {
  return (
    ROLE_META[role]?.uploadFolders.includes(folder as UploadFolderKey) ?? false
  );
}

/** Hak kelola penuh (tambah/edit/hapus) absensi rapat */
export function canAccessMeetingAttendance(role: UserRole): boolean {
  return ROLE_META[role]?.canManageMeetings ?? false;
}

/** Hak lihat/pantau absensi rapat (termasuk Ketua Umum mode read-only) */
export function canViewMeetingAttendance(role: UserRole): boolean {
  return role === "KETUA_UMUM" || canAccessMeetingAttendance(role);
}
