import { z } from "zod";
import type {
  ArchiveCategory,
  CashType,
  DispositionPriority,
  DispositionStatus,
  KaderLevel,
  ProkerStatus,
  RabStatus,
  UserRole,
} from "@prisma/client";
import { USER_ROLE_VALUES } from "@/features/users/user.dto";

const optionalText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null));

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .refine(
    (val) =>
      !val ||
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Tautan harus berupa URL valid (https://...) atau path internal (/...)."
  )
  .transform((v) => (v && v.length > 0 ? v : null));

const optionalDateString = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? new Date(v) : null))
  .refine(
    (d) => d === null || !Number.isNaN(d.getTime()),
    "Format tanggal tidak valid."
  );

// =========================================================
// 1. PROGRAM KERJA (SEMUA PIMPINAN HARIAN & 8 BIDANG)
// =========================================================

export const PROKER_STATUS_VALUES = [
  "PLANNING",
  "IN_PROGRESS",
  "COMPLETED",
  "ON_HOLD",
] as const;

export const createProkerSchema = z.object({
  title: z.string().trim().min(3, "Judul proker minimal 3 karakter.").max(160),
  description: z
    .string()
    .trim()
    .min(5, "Deskripsi proker wajib diisi.")
    .max(3000),
  targetDate: optionalDateString,
  progressPct: z.coerce.number().int().min(0).max(100).default(0),
  status: z.enum(PROKER_STATUS_VALUES).default("PLANNING"),
  budgetPlan: z
    .union([
      z.coerce.number().int().min(0).max(1000000000),
      z.literal(""),
      z.null(),
    ])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  reportSummary: optionalText(3000),
});

export const updateProkerSchema = createProkerSchema.partial();

export interface WorkProgramItem {
  id: string;
  ownerRole: UserRole;
  title: string;
  description: string;
  targetDate: string | null;
  progressPct: number;
  status: ProkerStatus;
  budgetPlan: number | null;
  reportSummary: string | null;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

// =========================================================
// 2. DISPOSISI / CATATAN EVALUASI KETUA UMUM
// =========================================================

export const DISPOSITION_PRIORITY_VALUES = [
  "NORMAL",
  "PENTING",
  "SEGERA",
] as const;

export const DISPOSITION_STATUS_VALUES = [
  "BARU",
  "DIBACA",
  "DITINDAKLANJUTI",
] as const;

export const createDispositionSchema = z.object({
  targetRole: z.enum(USER_ROLE_VALUES),
  subject: z
    .string()
    .trim()
    .min(3, "Subjek disposisi minimal 3 karakter.")
    .max(160),
  message: z
    .string()
    .trim()
    .min(5, "Isi catatan/instruksi wajib diisi.")
    .max(3000),
  priority: z.enum(DISPOSITION_PRIORITY_VALUES).default("NORMAL"),
});

export const updateDispositionSchema = z.object({
  status: z.enum(DISPOSITION_STATUS_VALUES).optional(),
  replyNote: optionalText(2000),
});

export interface DispositionItem {
  id: string;
  targetRole: UserRole;
  subject: string;
  message: string;
  priority: DispositionPriority;
  status: DispositionStatus;
  replyNote: string | null;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}

// =========================================================
// 3. E-ARSIP SURAT & SK (SEKRETARIS UMUM)
// =========================================================

export const ARCHIVE_CATEGORY_VALUES = [
  "SURAT_MASUK",
  "SURAT_KELUAR",
  "SK_ORGANISASI",
  "NOTULENSI",
  "PROPOSAL_LPJ",
] as const;

export const createArchiveSchema = z.object({
  letterNumber: z
    .string()
    .trim()
    .min(2, "Nomor surat/dokumen wajib diisi.")
    .max(100),
  title: z
    .string()
    .trim()
    .min(3, "Perihal/judul dokumen minimal 3 karakter.")
    .max(200),
  category: z.enum(ARCHIVE_CATEGORY_VALUES),
  senderOrTo: z.string().trim().min(2, "Pengirim/tujuan wajib diisi.").max(160),
  documentDate: z
    .string()
    .trim()
    .min(1, "Tanggal dokumen wajib diisi.")
    .transform((v) => new Date(v))
    .refine((d) => !Number.isNaN(d.getTime()), "Tanggal dokumen tidak valid."),
  fileUrl: optionalUrl,
  notes: optionalText(1500),
});

export const updateArchiveSchema = createArchiveSchema.partial();

export interface ArchiveItem {
  id: string;
  letterNumber: string;
  title: string;
  category: ArchiveCategory;
  senderOrTo: string;
  documentDate: string;
  fileUrl: string | null;
  notes: string | null;
  createdByName: string;
  createdAt: string;
}

// =========================================================
// 4. BUKU KAS & RAB (BENDAHARA 1 & 2)
// =========================================================

export const CASH_TYPE_VALUES = ["PEMASUKAN", "PENGELUARAN"] as const;
export const RAB_STATUS_VALUES = [
  "TERCATAT",
  "PENGAJUAN",
  "DISETUJUI",
  "DITOLAK",
] as const;

export const createCashSchema = z.object({
  type: z.enum(CASH_TYPE_VALUES),
  title: z
    .string()
    .trim()
    .min(3, "Keterangan transaksi minimal 3 karakter.")
    .max(200),
  divisionRole: z
    .union([z.enum(USER_ROLE_VALUES), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  amount: z.coerce
    .number()
    .int("Nominal harus bilangan bulat.")
    .positive("Nominal harus lebih dari 0."),
  txDate: optionalDateString,
  status: z.enum(RAB_STATUS_VALUES).default("TERCATAT"),
  receiptUrl: optionalUrl,
  notes: optionalText(1500),
});

export const updateCashSchema = createCashSchema.partial();

export interface CashTransactionItem {
  id: string;
  type: CashType;
  title: string;
  divisionRole: UserRole | null;
  amount: number;
  txDate: string;
  status: RabStatus;
  receiptUrl: string | null;
  notes: string | null;
  createdByName: string;
  createdAt: string;
}

export interface CashSummary {
  totalPemasukan: number;
  totalPengeluaran: number;
  saldoAkhir: number;
  pendingRabCount: number;
}

// =========================================================
// 5. DATABASE ANGGOTA & DIREKTORI CABANG/RANTING (PERKADERAN)
// =========================================================

export const KADER_LEVEL_VALUES = [
  "BELUM_TM",
  "TM_1",
  "TM_2",
  "TM_3",
  "PFP_1",
  "PFP_2",
] as const;

export const createBranchSchema = z.object({
  branchPcName: z
    .string()
    .trim()
    .min(2, "Nama Pimpinan Cabang minimal 2 karakter.")
    .max(120),
  district: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const deleteBranchSchema = z.object({
  branchPcName: z
    .string()
    .trim()
    .min(2, "Nama Pimpinan Cabang wajib diisi.")
    .max(120),
});

export const createRantingSchema = z.object({
  branchPcName: z
    .string()
    .trim()
    .min(2, "Asal Pimpinan Cabang wajib dipilih.")
    .max(120),
  rantingName: z
    .string()
    .trim()
    .min(2, "Nama Pimpinan Ranting minimal 2 karakter.")
    .max(120),
  schoolName: z
    .string()
    .trim()
    .max(150)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : "-")),
});

export const deleteRantingSchema = z.object({
  branchPcName: z
    .string()
    .trim()
    .min(2, "Asal Pimpinan Cabang wajib diisi.")
    .max(120),
  rantingName: z
    .string()
    .trim()
    .min(2, "Nama Pimpinan Ranting wajib diisi.")
    .max(120),
});

export const createKaderSchema = z.object({
  fullName: z.string().trim().min(2, "Nama anggota wajib diisi.").max(120),
  gender: z.enum(["L", "P"]),
  birthYear: z
    .union([
      z.coerce.number().int().min(1990).max(2025),
      z.literal(""),
      z.null(),
    ])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  schoolOrCampus: z
    .string()
    .trim()
    .max(150)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : "-")),
  branchPcName: z
    .string()
    .trim()
    .min(2, "Asal Pimpinan Cabang wajib dipilih.")
    .max(120),
  rantingPrName: optionalText(120),
  cadreLevel: z.enum(KADER_LEVEL_VALUES).default("TM_1"),
  joinYear: z
    .union([
      z.coerce.number().int().min(2015).max(2035),
      z.literal(""),
      z.null(),
    ])
    .optional()
    .transform((v) => (v === "" || v === undefined ? null : v)),
  isActive: z.boolean().optional().default(true),
  notes: optionalText(1000),
});

export const updateKaderSchema = createKaderSchema.partial();

export interface BranchRantingOption {
  id: string;
  name: string;
  schoolName: string;
}

export interface BranchDirectoryItem {
  name: string;
  district: string;
  rantings: BranchRantingOption[];
}

export interface KaderItem {
  id: string;
  fullName: string;
  gender: string;
  birthYear: number | null;
  schoolOrCampus: string;
  branchPcName: string;
  rantingPrName: string | null;
  cadreLevel: KaderLevel;
  joinYear: number | null;
  isActive: boolean;
  notes: string | null;
  createdByName: string;
  createdAt: string;
}

// =========================================================
// 6. MODUL KHUSUS BIDANG (ORGANISASI, KDI, PIP, ASBO, PKK, TI, LH)
// =========================================================

export const createDivisionRecordSchema = z.object({
  title: z.string().trim().min(3, "Judul data minimal 3 karakter.").max(200),
  summary: optionalText(3000),
  status: z.string().trim().min(2).max(40).default("AKTIF"),
  attachmentUrl: optionalUrl,
  metadata: z.record(z.string(), z.unknown()).optional().nullable(),
});

export const updateDivisionRecordSchema = createDivisionRecordSchema.partial();

export interface DivisionRecordItem {
  id: string;
  ownerRole: UserRole;
  recordType: string;
  title: string;
  summary: string | null;
  status: string;
  attachmentUrl: string | null;
  metadata: Record<string, unknown> | null;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

// =========================================================
// 7. EXECUTIVE OVERVIEW KETUA UMUM (DATA LENGKAP PER BIDANG)
// =========================================================

export interface RoleProgressSummary {
  role: UserRole;
  label: string;
  totalProker: number;
  completedProker: number;
  avgProgress: number;
  specialCount: number;
  specialLabel: string;
}

export interface KetumExecutiveOverview {
  totals: {
    activeUsers: number;
    totalProker: number;
    completedProker: number;
    avgProkerProgress: number;
    totalKader: number;
    totalArsip: number;
    totalDivisionRecords: number;
    openDispositions: number;
  };
  cashSummary: CashSummary;
  kaderByLevel: { level: KaderLevel; count: number }[];
  topBranches: { branchPcName: string; count: number }[];
  roleBreakdown: RoleProgressSummary[];
  branchDirectory: BranchDirectoryItem[];
  allProkers: WorkProgramItem[];
  allArchives: ArchiveItem[];
  allCash: CashTransactionItem[];
  allKaders: KaderItem[];
  allDivisionRecords: DivisionRecordItem[];
  recentProkers: WorkProgramItem[];
  recentArchives: ArchiveItem[];
  recentCash: CashTransactionItem[];
  recentKaders: KaderItem[];
  recentDivisionRecords: DivisionRecordItem[];
  dispositions: DispositionItem[];
}