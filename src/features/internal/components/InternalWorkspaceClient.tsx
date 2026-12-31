"use client";

import { FormEvent, useState } from "react";
import type {
  ArchiveCategory,
  CashType,
  DispositionStatus,
  ProkerStatus,
  RabStatus,
  UserRole,
} from "@prisma/client";
import {
  ClipboardList,
  ClipboardCheck,
  MessageSquareText,
  Archive,
  Wallet,
  Users,
  FolderKanban,
  Library,
  Building2,
  Calendar,
  Newspaper,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { AdminUser } from "@/features/auth/auth.dto";
import {
  ARCHIVE_CATEGORY_VALUES,
  ArchiveItem,
  BranchDirectoryItem,
  CASH_TYPE_VALUES,
  CashSummary,
  CashTransactionItem,
  DispositionItem,
  DivisionRecordItem,
  KaderItem,
  PROKER_STATUS_VALUES,
  RAB_STATUS_VALUES,
  WorkProgramItem,
} from "@/features/internal/internal.dto";
import { KaderBranchExplorer } from "@/features/internal/components/KaderBranchExplorer";
import { LibraryItem } from "@/features/library/data/library-mock";
import { LibraryManager } from "@/features/library/components/LibraryManager";
import { AdminBranchesManager } from "@/features/admin/components/AdminBranchesManager";
import { AdminEventsManager } from "@/features/admin/components/AdminEventsManager";
import { AdminNewsManager } from "@/features/admin/components/AdminNewsManager";
import { MeetingAttendanceManager } from "@/features/meetings/components/MeetingAttendanceManager";
import {
  ALL_INTERNAL_ROLES,
  canAccessCmsSection,
  canAccessMeetingAttendance,
  getRoleMeta,
  ROLE_META,
} from "@/shared/lib/rbac";

interface InternalWorkspaceClientProps {
  user: AdminUser;
  initialProkers: WorkProgramItem[];
  initialDispositions: DispositionItem[];
  initialArchives: ArchiveItem[];
  initialCash: { items: CashTransactionItem[]; summary: CashSummary };
  initialKaders: KaderItem[];
  initialBranches: BranchDirectoryItem[];
  initialDivisionRecords: DivisionRecordItem[];
  initialLibraryItems?: LibraryItem[];
  initialBranchesCount?: number;
  initialEventsCount?: number;
  initialNewsCount?: number;
  initialMeetingsCount?: number;
}

type WorkspaceTab =
  | "kegiatan"
  | "pc_pr"
  | "absensi"
  | "perpustakaan"
  | "berita"
  | "khusus"
  | "proker"
  | "disposisi";

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data?.detail || data?.error || `Permintaan gagal (${res.status}).`
    );
  }
  return data as T;
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(iso: string | null): string {
  if (!iso) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function getDefaultTab(role: UserRole): WorkspaceTab {
  if (canAccessCmsSection(role, "events")) return "kegiatan";
  if (canAccessCmsSection(role, "branches")) return "pc_pr";
  if (canAccessMeetingAttendance(role)) return "absensi";
  if (canAccessCmsSection(role, "library")) return "perpustakaan";
  if (canAccessCmsSection(role, "news")) return "berita";
  return "proker";
}

export function InternalWorkspaceClient({
  user,
  initialProkers,
  initialDispositions,
  initialArchives,
  initialCash,
  initialKaders,
  initialBranches,
  initialDivisionRecords,
  initialLibraryItems = [],
  initialBranchesCount = 0,
  initialEventsCount = 0,
  initialNewsCount = 0,
  initialMeetingsCount = 0,
}: InternalWorkspaceClientProps) {
  const roleMeta = getRoleMeta(user.role);

  const canManageBranches = canAccessCmsSection(user.role, "branches");
  const canManageEvents = canAccessCmsSection(user.role, "events");
  const canManageLibrary = canAccessCmsSection(user.role, "library");
  const canManageNews = canAccessCmsSection(user.role, "news");
  const canManageMeetings = canAccessMeetingAttendance(user.role);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() =>
    getDefaultTab(user.role)
  );
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State data utama
  const [prokers, setProkers] = useState<WorkProgramItem[]>(initialProkers);
  const [dispositions, setDispositions] =
    useState<DispositionItem[]>(initialDispositions);
  const [archives, setArchives] = useState<ArchiveItem[]>(initialArchives);
  const [cashItems, setCashItems] = useState<CashTransactionItem[]>(
    initialCash.items
  );
  const [kadersCount, setKadersCount] = useState<number>(initialKaders.length);
  const [divisionRecords, setDivisionRecords] = useState<DivisionRecordItem[]>(
    initialDivisionRecords
  );
  const [libraryCount, setLibraryCount] = useState<number>(
    initialLibraryItems.length
  );
  const [meetingsCount, setMeetingsCount] =
    useState<number>(initialMeetingsCount);

  // Form Proker
  const [prokerTitle, setProkerTitle] = useState("");
  const [prokerDesc, setProkerDesc] = useState("");
  const [prokerDate, setProkerDate] = useState("");
  const [prokerBudget, setProkerBudget] = useState("");
  const [prokerStatus, setProkerStatus] = useState<ProkerStatus>("PLANNING");
  const [prokerProgress, setProkerProgress] = useState("0");

  // Form Balas Disposisi
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  // Form E-Arsip (Sekum)
  const [letterNumber, setLetterNumber] = useState("");
  const [archiveTitle, setArchiveTitle] = useState("");
  const [archiveCategory, setArchiveCategory] =
    useState<ArchiveCategory>("SURAT_KELUAR");
  const [senderOrTo, setSenderOrTo] = useState("");
  const [documentDate, setDocumentDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [archiveFileUrl, setArchiveFileUrl] = useState("");

  // Form Buku Kas (Bendahara)
  const [cashType, setCashType] = useState<CashType>("PEMASUKAN");
  const [cashTitle, setCashTitle] = useState("");
  const [cashAmount, setCashAmount] = useState("");
  const [cashDivision, setCashDivision] = useState<UserRole | "">("");
  const [cashStatus, setCashStatus] = useState<RabStatus>("TERCATAT");
  const [cashReceiptUrl, setCashReceiptUrl] = useState("");

  // Form Modul Khusus 7 Bidang
  const [recordTitle, setRecordTitle] = useState("");
  const [recordSummary, setRecordSummary] = useState("");
  const [recordStatus, setRecordStatus] = useState(
    roleMeta.divisionRecord?.statusOptions[0] ?? "AKTIF"
  );
  const [recordUrl, setRecordUrl] = useState("");

  // Hitung ulang ringkasan kas secara live
  const cashSummary = cashItems.reduce<CashSummary>(
    (acc, item) => {
      const counts = item.status === "TERCATAT" || item.status === "DISETUJUI";
      if (counts) {
        if (item.type === "PEMASUKAN") acc.totalPemasukan += item.amount;
        if (item.type === "PENGELUARAN") acc.totalPengeluaran += item.amount;
      }
      if (item.status === "PENGAJUAN") acc.pendingRabCount += 1;
      acc.saldoAkhir = acc.totalPemasukan - acc.totalPengeluaran;
      return acc;
    },
    {
      totalPemasukan: 0,
      totalPengeluaran: 0,
      saldoAkhir: 0,
      pendingRabCount: 0,
    }
  );

  // Label Tab Modul Khusus sesuai Role
  const specialTabLabel =
    user.role === "SEKRETARIS_UMUM"
      ? `E-Arsip (${archives.length})`
      : user.role === "BENDAHARA_1" || user.role === "BENDAHARA_2"
      ? `Buku Kas & RAB (${cashItems.length})`
      : user.role === "BIDANG_PERKADERAN"
      ? `Data Anggota Kader (${kadersCount})`
      : `${roleMeta.divisionRecord?.menuLabel ?? "Catatan Bidang"} (${
          divisionRecords.length
        })`;

  const SpecialIcon =
    user.role === "SEKRETARIS_UMUM"
      ? Archive
      : user.role === "BENDAHARA_1" || user.role === "BENDAHARA_2"
      ? Wallet
      : user.role === "BIDANG_PERKADERAN"
      ? Users
      : FolderKanban;

  const workspaceTabs: Array<{
    id: WorkspaceTab;
    label: string;
    icon: typeof ClipboardList;
    badgeText?: string;
  }> = [
    ...(canManageEvents
      ? [
          {
            id: "kegiatan" as const,
            label: `Kalender Kegiatan (${initialEventsCount})`,
            icon: Calendar,
            badgeText: "Live",
          },
        ]
      : []),
    ...(canManageBranches
      ? [
          {
            id: "pc_pr" as const,
            label: `Data PC & PR (${initialBranchesCount})`,
            icon: Building2,
            badgeText: "Live",
          },
        ]
      : []),
    ...(canManageMeetings
      ? [
          {
            id: "absensi" as const,
            label: `Absensi Rapat (${meetingsCount})`,
            icon: ClipboardCheck,
            badgeText: "Sync",
          },
        ]
      : []),
    ...(canManageLibrary
      ? [
          {
            id: "perpustakaan" as const,
            label: `Perpustakaan (${libraryCount})`,
            icon: Library,
            badgeText: "Live",
          },
        ]
      : []),
    ...(canManageNews
      ? [
          {
            id: "berita" as const,
            label: `Berita & Opini (${initialNewsCount})`,
            icon: Newspaper,
            badgeText: "Live",
          },
        ]
      : []),
    {
      id: "khusus",
      label: specialTabLabel,
      icon: SpecialIcon,
    },
    {
      id: "proker",
      label: `Program Kerja (${prokers.length})`,
      icon: ClipboardList,
    },
    {
      id: "disposisi",
      label: `Disposisi Ketum (${dispositions.length})`,
      icon: MessageSquareText,
    },
  ];

  // =========================================================
  // HANDLERS
  // =========================================================

  const handleCreateProker = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await requestJson<{ item: WorkProgramItem; message: string }>(
        "/api/internal/proker",
        {
          method: "POST",
          body: JSON.stringify({
            title: prokerTitle,
            description: prokerDesc,
            targetDate: prokerDate || undefined,
            budgetPlan: prokerBudget ? Number(prokerBudget) : undefined,
            status: prokerStatus,
            progressPct: Number(prokerProgress) || 0,
          }),
        }
      );
      setProkers((prev) => [res.item, ...prev]);
      setProkerTitle("");
      setProkerDesc("");
      setProkerDate("");
      setProkerBudget("");
      setProkerProgress("0");
      setProkerStatus("PLANNING");
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan proker.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickProgress = async (
    item: WorkProgramItem,
    nextPct: number,
    nextStatus: ProkerStatus
  ) => {
    try {
      const res = await requestJson<{ item: WorkProgramItem }>(
        `/api/internal/proker/${item.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ progressPct: nextPct, status: nextStatus }),
        }
      );
      setProkers((prev) =>
        prev.map((p) => (p.id === res.item.id ? res.item : p))
      );
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal update progres.",
      });
    }
  };

  const handleDeleteProker = async (id: string) => {
    if (!window.confirm("Hapus program kerja ini?")) return;
    try {
      await requestJson(`/api/internal/proker/${id}`, { method: "DELETE" });
      setProkers((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus proker.",
      });
    }
  };

  const handleReplyDisposition = async (
    id: string,
    status: DispositionStatus
  ) => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await requestJson<{ item: DispositionItem; message: string }>(
        `/api/internal/disposisi/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status,
            replyNote: replyMap[id] ?? undefined,
          }),
        }
      );
      setDispositions((prev) =>
        prev.map((d) => (d.id === res.item.id ? res.item : d))
      );
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Gagal menanggapi disposisi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateArchive = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await requestJson<{ item: ArchiveItem; message: string }>(
        "/api/internal/arsip",
        {
          method: "POST",
          body: JSON.stringify({
            letterNumber,
            title: archiveTitle,
            category: archiveCategory,
            senderOrTo,
            documentDate,
            fileUrl: archiveFileUrl || undefined,
          }),
        }
      );
      setArchives((prev) => [res.item, ...prev]);
      setLetterNumber("");
      setArchiveTitle("");
      setSenderOrTo("");
      setArchiveFileUrl("");
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan arsip.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteArchive = async (id: string) => {
    if (!window.confirm("Hapus dokumen arsip ini?")) return;
    try {
      await requestJson(`/api/internal/arsip/${id}`, { method: "DELETE" });
      setArchives((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus arsip.",
      });
    }
  };

  const handleCreateCash = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await requestJson<{
        item: CashTransactionItem;
        message: string;
      }>("/api/internal/kas", {
        method: "POST",
        body: JSON.stringify({
          type: cashType,
          title: cashTitle,
          amount: Number(cashAmount),
          divisionRole: cashDivision || undefined,
          status: cashStatus,
          receiptUrl: cashReceiptUrl || undefined,
        }),
      });
      setCashItems((prev) => [res.item, ...prev]);
      setCashTitle("");
      setCashAmount("");
      setCashReceiptUrl("");
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mencatat transaksi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCash = async (id: string) => {
    if (!window.confirm("Hapus transaksi kas ini?")) return;
    try {
      await requestJson(`/api/internal/kas/${id}`, { method: "DELETE" });
      setCashItems((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus transaksi.",
      });
    }
  };

  const handleCreateDivisionRecord = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await requestJson<{
        item: DivisionRecordItem;
        message: string;
      }>("/api/internal/records", {
        method: "POST",
        body: JSON.stringify({
          title: recordTitle,
          summary: recordSummary || undefined,
          status: recordStatus,
          attachmentUrl: recordUrl || undefined,
        }),
      });
      setDivisionRecords((prev) => [res.item, ...prev]);
      setRecordTitle("");
      setRecordSummary("");
      setRecordUrl("");
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan catatan.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDivisionRecord = async (id: string) => {
    if (!window.confirm("Hapus catatan bidang ini?")) return;
    try {
      await requestJson(`/api/internal/records/${id}`, { method: "DELETE" });
      setDivisionRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus catatan.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigasi Tab Workspace */}
      <div className="flex flex-wrap gap-2">
        {workspaceTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setFeedback(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-black transition-all ${
                active
                  ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint shadow-[3px_3px_0px_#4ade80]"
                  : "border-sky-200 bg-white text-[#0c4a6e] hover:border-[#0c4a6e]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {tab.badgeText && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-black uppercase ${
                    active
                      ? "bg-brand-mint text-[#0c4a6e]"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {tab.badgeText}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-start gap-2 rounded-2xl border-2 p-3.5 text-xs font-bold ${
            feedback.type === "success"
              ? "border-emerald-600 bg-emerald-50 text-emerald-900"
              : "border-rose-500 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* =========================================================
          MODUL SINKRON 2 ARAH (ADMIN UTAMA & HALAMAN PUBLIK)
         ========================================================= */}
      {activeTab === "kegiatan" && canManageEvents && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-2xl border-2 border-emerald-600/40 bg-emerald-50 px-4 py-3 text-xs font-extrabold text-emerald-900">
            <RefreshCw className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              Tersinkronisasi langsung dengan <strong>Admin Utama</strong> dan
              halaman publik <strong>Beranda &amp; /kegiatan</strong>.
            </span>
          </div>
          <AdminEventsManager />
        </div>
      )}

      {activeTab === "pc_pr" && canManageBranches && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-2xl border-2 border-emerald-600/40 bg-emerald-50 px-4 py-3 text-xs font-extrabold text-emerald-900">
            <RefreshCw className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              Tersinkronisasi langsung dengan <strong>Admin Utama</strong>,{" "}
              <strong>Bidang Perkaderan &amp; Organisasi</strong>, serta
              halaman publik <strong>/pc-pr</strong>.
            </span>
          </div>
          <AdminBranchesManager />
        </div>
      )}

      {activeTab === "absensi" && canManageMeetings && (
        <MeetingAttendanceManager
          roleLabel="Bidang Organisasi & Admin Utama"
          onSessionsChange={(next) => setMeetingsCount(next.length)}
        />
      )}

      {activeTab === "perpustakaan" && canManageLibrary && (
        <LibraryManager
          initialItems={initialLibraryItems}
          roleLabel={roleMeta.label}
          onItemsChange={(next) => setLibraryCount(next.length)}
        />
      )}

      {activeTab === "berita" && canManageNews && (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 rounded-2xl border-2 border-emerald-600/40 bg-emerald-50 px-4 py-3 text-xs font-extrabold text-emerald-900">
            <RefreshCw className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              Tersinkronisasi langsung dengan <strong>Admin Utama</strong> dan
              halaman publik <strong>Beranda &amp; /berita</strong>.
            </span>
          </div>
          <AdminNewsManager />
        </div>
      )}

      {/* =========================================================
          TAB 1: PROGRAM KERJA
         ========================================================= */}
      {activeTab === "proker" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateProker}
            className="space-y-3.5 rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] lg:col-span-5"
          >
            <h2 className="text-base font-black text-[#0c4a6e]">
              Tambah Program Kerja ({roleMeta.shortLabel})
            </h2>

            <input
              type="text"
              required
              value={prokerTitle}
              onChange={(e) => setProkerTitle(e.target.value)}
              placeholder="Judul program kerja"
              className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
            />

            <textarea
              rows={3}
              required
              value={prokerDesc}
              onChange={(e) => setProkerDesc(e.target.value)}
              placeholder="Deskripsi singkat, sasaran, atau rencana pelaksanaan..."
              className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase text-slate-500">
                  Target Tanggal
                </label>
                <input
                  type="date"
                  value={prokerDate}
                  onChange={(e) => setProkerDate(e.target.value)}
                  className="w-full rounded-xl border-2 border-sky-200 px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase text-slate-500">
                  Estimasi RAB (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={prokerBudget}
                  onChange={(e) => setProkerBudget(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-xl border-2 border-sky-200 px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase text-slate-500">
                  Status
                </label>
                <select
                  value={prokerStatus}
                  onChange={(e) =>
                    setProkerStatus(e.target.value as ProkerStatus)
                  }
                  className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                >
                  {PROKER_STATUS_VALUES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-black uppercase text-slate-500">
                  Progres ({prokerProgress}%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={prokerProgress}
                  onChange={(e) => setProkerProgress(e.target.value)}
                  className="w-full rounded-xl border-2 border-sky-200 px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>Simpan Program Kerja</span>
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {prokers.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-sky-200 bg-white p-8 text-center text-xs font-bold text-slate-500">
                Belum ada program kerja tercatat. Tambahkan program kerja pertamamu di sebelah kiri.
              </div>
            ) : (
              prokers.map((p) => (
                <div
                  key={p.id}
                  className="rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[4px_4px_0px_#0c4a6e]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                        {p.status} • {p.progressPct}%
                      </span>
                      <h3 className="mt-1.5 text-sm font-black text-[#0c4a6e]">
                        {p.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteProker(p.id)}
                      aria-label="Hapus proker"
                      className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-1 text-xs font-semibold text-slate-600">
                    {p.description}
                  </p>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-sky-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0284c7] to-brand-mint"
                      style={{ width: `${Math.min(100, p.progressPct)}%` }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
                    <span>
                      Target: {formatDate(p.targetDate)}
                      {p.budgetPlan !== null
                        ? ` • RAB: ${formatRupiah(p.budgetPlan)}`
                        : ""}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickProgress(p, 50, "IN_PROGRESS")
                        }
                        className="cursor-pointer rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 text-[10px] font-black text-[#0c4a6e]"
                      >
                        Set 50%
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickProgress(p, 100, "COMPLETED")}
                        className="cursor-pointer rounded-lg border border-emerald-400 bg-emerald-50 px-2.5 py-1 text-[10px] font-black text-emerald-800"
                      >
                        Tandai Selesai
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================
          TAB 2: MODUL KHUSUS SESUAI JABATAN / BIDANG
         ========================================================= */}
      {activeTab === "khusus" && user.role === "SEKRETARIS_UMUM" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateArchive}
            className="space-y-3.5 rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] lg:col-span-5"
          >
            <h2 className="text-base font-black text-[#0c4a6e]">
              Catat E-Arsip Surat &amp; SK
            </h2>
            <input
              type="text"
              required
              value={letterNumber}
              onChange={(e) => setLetterNumber(e.target.value)}
              placeholder="Nomor Surat (Misal: 012/A.1/PD-IPM/2026)"
              className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
            />
            <input
              type="text"
              required
              value={archiveTitle}
              onChange={(e) => setArchiveTitle(e.target.value)}
              placeholder="Perihal / Judul Dokumen"
              className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={archiveCategory}
                onChange={(e) =>
                  setArchiveCategory(e.target.value as ArchiveCategory)
                }
                className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-xs font-bold text-[#0c4a6e]"
              >
                {ARCHIVE_CATEGORY_VALUES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="date"
                required
                value={documentDate}
                onChange={(e) => setDocumentDate(e.target.value)}
                className="w-full rounded-xl border-2 border-sky-200 px-3 py-2 text-xs font-bold text-[#0c4a6e]"
              />
            </div>
            <input
              type="text"
              required
              value={senderOrTo}
              onChange={(e) => setSenderOrTo(e.target.value)}
              placeholder="Pengirim / Tujuan Surat"
              className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
            />
            <input
              type="url"
              value={archiveFileUrl}
              onChange={(e) => setArchiveFileUrl(e.target.value)}
              placeholder="Tautan Google Drive / PDF (opsional)"
              className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
            >
              <Plus className="h-4 w-4" />
              <span>Simpan Arsip</span>
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {archives.map((a) => (
              <div
                key={a.id}
                className="flex items-start justify-between gap-3 rounded-3xl border-2 border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e]"
              >
                <div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black text-amber-900">
                    {a.category} • {formatDate(a.documentDate)}
                  </span>
                  <h3 className="mt-1.5 text-sm font-black text-[#0c4a6e]">
                    {a.title}
                  </h3>
                  <p className="text-xs font-bold text-slate-600">
                    No: {a.letterNumber} • {a.senderOrTo}
                  </p>
                  {a.fileUrl && (
                    <a
                      href={a.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-black text-brand-blue hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Buka Dokumen</span>
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteArchive(a.id)}
                  className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "khusus" &&
        (user.role === "BENDAHARA_1" || user.role === "BENDAHARA_2") && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border-2 border-[#0c4a6e] bg-emerald-50 p-4">
                <p className="text-[11px] font-black uppercase text-emerald-800">
                  Total Pemasukan
                </p>
                <p className="mt-1 text-xl font-black text-emerald-950">
                  {formatRupiah(cashSummary.totalPemasukan)}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#0c4a6e] bg-rose-50 p-4">
                <p className="text-[11px] font-black uppercase text-rose-800">
                  Total Pengeluaran
                </p>
                <p className="mt-1 text-xl font-black text-rose-950">
                  {formatRupiah(cashSummary.totalPengeluaran)}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice p-4">
                <p className="text-[11px] font-black uppercase text-[#0c4a6e]">
                  Saldo Kas Akhir
                </p>
                <p className="mt-1 text-xl font-black text-[#0c4a6e]">
                  {formatRupiah(cashSummary.saldoAkhir)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateCash}
                className="space-y-3.5 rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] lg:col-span-5"
              >
                <h2 className="text-base font-black text-[#0c4a6e]">
                  Catat Transaksi Kas / RAB
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={cashType}
                    onChange={(e) => setCashType(e.target.value as CashType)}
                    className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                  >
                    {CASH_TYPE_VALUES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    value={cashStatus}
                    onChange={(e) => setCashStatus(e.target.value as RabStatus)}
                    className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                  >
                    {RAB_STATUS_VALUES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={cashTitle}
                  onChange={(e) => setCashTitle(e.target.value)}
                  placeholder="Keterangan transaksi (Misal: Kas Iuran Bulanan)"
                  className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  placeholder="Nominal (Rupiah)"
                  className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
                />
                <select
                  value={cashDivision}
                  onChange={(e) =>
                    setCashDivision((e.target.value as UserRole) || "")
                  }
                  className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-xs font-bold text-[#0c4a6e]"
                >
                  <option value="">Umum / Semua Bidang</option>
                  {ALL_INTERNAL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_META[r].label}
                    </option>
                  ))}
                </select>
                <input
                  type="url"
                  value={cashReceiptUrl}
                  onChange={(e) => setCashReceiptUrl(e.target.value)}
                  placeholder="Link bukti nota/kwitansi (opsional)"
                  className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Simpan Transaksi</span>
                </button>
              </form>

              <div className="space-y-3 lg:col-span-7">
                {cashItems.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-3 rounded-3xl border-2 border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e]"
                  >
                    <div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                          c.type === "PEMASUKAN"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {c.type} • {c.status}
                      </span>
                      <h3 className="mt-1.5 text-sm font-black text-[#0c4a6e]">
                        {c.title}
                      </h3>
                      <p className="text-xs font-black text-slate-700">
                        {formatRupiah(c.amount)} • {formatDate(c.txDate)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCash(c.id)}
                      className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      {/* BIDANG PERKADERAN: DATABASE ANGGOTA KADER PER CABANG & RANTING */}
      {activeTab === "khusus" && user.role === "BIDANG_PERKADERAN" && (
        <KaderBranchExplorer
          initialKaders={initialKaders}
          initialBranches={initialBranches}
          canManage={true}
          onKadersChange={(next) => setKadersCount(next.length)}
        />
      )}

      {activeTab === "khusus" && roleMeta.divisionRecord && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateDivisionRecord}
            className="space-y-3.5 rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] lg:col-span-5"
          >
            <div>
              <h2 className="text-base font-black text-[#0c4a6e]">
                {roleMeta.divisionRecord.heading}
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-slate-500">
                {roleMeta.divisionRecord.subtitle}
              </p>
            </div>
            <input
              type="text"
              required
              value={recordTitle}
              onChange={(e) => setRecordTitle(e.target.value)}
              placeholder={roleMeta.divisionRecord.itemPlaceholder}
              className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
            />
            <textarea
              rows={3}
              value={recordSummary}
              onChange={(e) => setRecordSummary(e.target.value)}
              placeholder="Ringkasan, catatan teknis, atau hasil kegiatan..."
              className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
            />
            <select
              value={recordStatus}
              onChange={(e) => setRecordStatus(e.target.value)}
              className="w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-xs font-bold text-[#0c4a6e]"
            >
              {roleMeta.divisionRecord.statusOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <input
              type="url"
              value={recordUrl}
              onChange={(e) => setRecordUrl(e.target.value)}
              placeholder="Link Drive / Canva / Dokumen (opsional)"
              className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e]"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
            >
              <Plus className="h-4 w-4" />
              <span>Simpan Catatan Bidang</span>
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {divisionRecords.map((rec) => (
              <div
                key={rec.id}
                className="flex items-start justify-between gap-3 rounded-3xl border-2 border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e]"
              >
                <div>
                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                    {rec.status} • {formatDate(rec.updatedAt)}
                  </span>
                  <h3 className="mt-1.5 text-sm font-black text-[#0c4a6e]">
                    {rec.title}
                  </h3>
                  {rec.summary && (
                    <p className="mt-1 text-xs font-semibold text-slate-600">
                      {rec.summary}
                    </p>
                  )}
                  {rec.attachmentUrl && (
                    <a
                      href={rec.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-black text-brand-blue hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Buka Lampiran</span>
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteDivisionRecord(rec.id)}
                  className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================
          TAB 3: DISPOSISI MASUK DARI KETUA UMUM
         ========================================================= */}
      {activeTab === "disposisi" && (
        <div className="space-y-4">
          {dispositions.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-sky-200 bg-white p-8 text-center text-xs font-bold text-slate-500">
              Belum ada catatan disposisi atau evaluasi masuk dari Ketua Umum.
            </div>
          ) : (
            dispositions.map((d) => (
              <div
                key={d.id}
                className="rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[4px_4px_0px_#0c4a6e]"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#0c4a6e] px-2.5 py-0.5 text-[10px] font-black text-brand-mint">
                    Dari: {d.authorName}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black text-amber-900">
                    {d.priority}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-emerald-800">
                    {d.status}
                  </span>
                </div>

                <h3 className="mt-2 text-sm font-black text-[#0c4a6e]">
                  {d.subject}
                </h3>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  {d.message}
                </p>

                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={replyMap[d.id] ?? d.replyNote ?? ""}
                    onChange={(e) =>
                      setReplyMap((prev) => ({
                        ...prev,
                        [d.id]: e.target.value,
                      }))
                    }
                    placeholder="Tulis laporan tindak lanjut untuk Ketua Umum..."
                    className="flex-1 rounded-xl border-2 border-sky-200 px-3.5 py-2 text-xs font-bold text-[#0c4a6e]"
                  />
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleReplyDisposition(d.id, "DITINDAKLANJUTI")}
                    className="cursor-pointer rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2 text-xs font-black text-[#0c4a6e]"
                  >
                    Kirim Tindak Lanjut
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
