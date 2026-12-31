"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { UserRole } from "@prisma/client";
import {
  History,
  PlusCircle,
  Pencil,
  Trash2,
  Layers,
  RefreshCw,
  Download,
  Search,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  FileCheck2,
  X,
} from "lucide-react";
import {
  AUDIT_MODULE_LABELS,
  AuditActionType,
  AuditModuleKey,
  ContentAuditItem,
  ContentAuditSummary,
  MAX_CONTENT_AUDIT_LOGS,
} from "@/features/admin/content-audit.dto";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";
import { ROLE_META } from "@/shared/lib/rbac";

const EMPTY_SUMMARY: ContentAuditSummary = {
  totalRecorded: 0,
  changesToday: 0,
  totalCleanedFiles: 0,
  latestChange: null,
};

const ACTION_BADGE: Record<
  AuditActionType,
  { label: string; className: string; icon: typeof Pencil }
> = {
  CREATE: {
    label: "Tambah",
    className: "border-emerald-700 bg-emerald-100 text-emerald-900",
    icon: PlusCircle,
  },
  UPDATE: {
    label: "Ubah",
    className: "border-sky-700 bg-sky-100 text-[#0c4a6e]",
    icon: Pencil,
  },
  DELETE: {
    label: "Hapus",
    className: "border-rose-700 bg-rose-100 text-rose-800",
    icon: Trash2,
  },
  MIXED: {
    label: "Campuran",
    className: "border-amber-600 bg-amber-100 text-amber-900",
    icon: Layers,
  },
};

function formatWibDateTime(iso: string): string {
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date(iso)) + " WIB"
    );
  } catch {
    return iso;
  }
}

function sanitizeCsvCell(raw: string): string {
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function exportAuditToCsv(items: ContentAuditItem[]) {
  const header = [
    "No",
    "Waktu (WIB)",
    "Aksi",
    "Modul",
    "Pelaku",
    "Role",
    "Ringkasan Perubahan",
    "File Media Dibersihkan",
  ];

  const rows = items.map((item, idx) => [
    String(idx + 1),
    formatWibDateTime(item.createdAt),
    ACTION_BADGE[item.action].label,
    item.moduleLabel,
    item.actorName,
    item.actorRoleLabel,
    item.summary,
    String(item.cleanedFilesCount ?? 0),
  ]);

  const csvContent = [header, ...rows]
    .map((line) => line.map(sanitizeCsvCell).join(","))
    .join("\r\n");

  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `audit-konten-pdipm-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AdminContentAuditView() {
  const [items, setItems] = useState<ContentAuditItem[]>([]);
  const [summary, setSummary] = useState<ContentAuditSummary>(EMPTY_SUMMARY);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const [actionFilter, setActionFilter] = useState<"ALL" | AuditActionType>(
    "ALL"
  );
  const [moduleFilter, setModuleFilter] = useState<"ALL" | AuditModuleKey>(
    "ALL"
  );
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadAudits = useCallback(async (silent = false) => {
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const res = await apiClient.get<{
        items: ContentAuditItem[];
        summary: ContentAuditSummary;
      }>("/api/admin/audit");
      setItems(res.items ?? []);
      setSummary(res.summary ?? EMPTY_SUMMARY);
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err) });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAudits(false);
  }, [loadAudits]);

  const handleClearAudits = async () => {
    if (
      !window.confirm(
        "Hapus seluruh riwayat audit perubahan konten? Tindakan ini tidak dapat dibatalkan."
      )
    ) {
      return;
    }

    setIsClearing(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/audit", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.detail ||
            data?.error ||
            `Gagal membersihkan audit (${res.status}).`
        );
      }

      setItems([]);
      setSummary(EMPTY_SUMMARY);
      setFeedback({
        type: "success",
        text: data?.message || "Riwayat audit perubahan konten dibersihkan.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Gagal membersihkan riwayat audit.",
      });
    } finally {
      setIsClearing(false);
    }
  };

  const moduleOptions = useMemo(
    () =>
      Object.entries(AUDIT_MODULE_LABELS) as Array<[AuditModuleKey, string]>,
    []
  );

  const roleOptions = useMemo(
    () =>
      Object.values(ROLE_META).map((meta) => ({
        value: meta.role,
        label: meta.label,
      })),
    []
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (actionFilter !== "ALL" && item.action !== actionFilter) return false;
      if (moduleFilter !== "ALL" && item.module !== moduleFilter) return false;
      if (roleFilter !== "ALL" && item.actorRole !== roleFilter) return false;
      if (!q) return true;

      return (
        item.actorName.toLowerCase().includes(q) ||
        item.actorRoleLabel.toLowerCase().includes(q) ||
        item.moduleLabel.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [items, actionFilter, moduleFilter, roleFilter, searchQuery]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
            <History className="h-3.5 w-3.5" />
            <span>Jejak Perubahan Multi-Bidang</span>
          </span>
          <h1 className="mt-2 text-2xl font-black text-[#0c4a6e] sm:text-3xl">
            Audit Perubahan Konten
          </h1>
          <p className="text-xs font-bold text-slate-600 sm:text-sm">
            Lacak siapa menambah, mengubah, atau menghapus Berita, Kegiatan,
            Data PC/PR, Perpustakaan, Galeri, Struktur, Profil, dan Absensi
            Rapat (maks. {MAX_CONTENT_AUDIT_LOGS} riwayat terbaru).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isRefreshing || isLoading}
            onClick={() => loadAudits(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-white px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] hover:bg-brand-ice disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>Segarkan</span>
          </button>

          <button
            type="button"
            disabled={filteredItems.length === 0}
            onClick={() => exportAuditToCsv(filteredItems)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Ekspor CSV</span>
          </button>

          <button
            type="button"
            disabled={isClearing || items.length === 0}
            onClick={handleClearAudits}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-rose-600 bg-rose-50 px-4 py-2 text-xs font-black text-rose-700 hover:bg-rose-100 disabled:opacity-50"
          >
            {isClearing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            <span>Bersihkan Log</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-brand-mint-light/70 p-4 shadow-[4px_4px_0px_#0c4a6e]">
          <p className="text-[11px] font-black uppercase tracking-wider text-emerald-900">
            Perubahan Hari Ini
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-950">
            {summary.changesToday}
          </p>
        </div>

        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-sky-50 p-4 shadow-[4px_4px_0px_#0c4a6e]">
          <p className="text-[11px] font-black uppercase tracking-wider text-[#0c4a6e]">
            File Lama Dibersihkan
          </p>
          <p className="mt-1 text-2xl font-black text-[#0c4a6e]">
            {summary.totalCleanedFiles}
            <span className="ml-1.5 text-xs font-bold text-slate-600">
              file storage
            </span>
          </p>
        </div>

        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e]">
          <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            Riwayat Tersimpan
          </p>
          <p className="mt-1 text-2xl font-black text-[#0c4a6e]">
            {summary.totalRecorded}
            <span className="ml-1 text-xs font-bold text-slate-500">
              / {MAX_CONTENT_AUDIT_LOGS}
            </span>
          </p>
        </div>

        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-brand-ice p-4 shadow-[4px_4px_0px_#0c4a6e]">
          <p className="text-[11px] font-black uppercase tracking-wider text-brand-blue-deep">
            Perubahan Terakhir
          </p>
          {summary.latestChange ? (
            <div className="mt-1">
              <p className="truncate text-sm font-black text-[#0c4a6e]">
                {summary.latestChange.actorName}
              </p>
              <p className="truncate text-[11px] font-bold text-brand-blue">
                {summary.latestChange.moduleLabel} •{" "}
                {summary.latestChange.actorRoleLabel}
              </p>
            </div>
          ) : (
            <p className="mt-1 text-sm font-black text-slate-500">
              Belum ada data
            </p>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-xs font-extrabold ${
            feedback.type === "success"
              ? "border-emerald-600 bg-brand-mint-light text-emerald-900"
              : "border-rose-500 bg-rose-50 text-rose-800"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer rounded-full p-1 hover:bg-black/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Filter & Pencarian */}
      <div className="flex flex-col gap-3 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[5px_5px_0px_#0c4a6e] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "CREATE", "UPDATE", "DELETE", "MIXED"] as const).map(
            (act) => {
              const active = actionFilter === act;
              const label = act === "ALL" ? "Semua" : ACTION_BADGE[act].label;
              return (
                <button
                  key={act}
                  type="button"
                  onClick={() => setActionFilter(act)}
                  className={`cursor-pointer rounded-full border-2 px-3 py-1.5 text-[11px] font-black transition-all ${
                    active
                      ? "border-[#0c4a6e] bg-[#0284c7] text-white shadow-[2px_2px_0px_#0c4a6e]"
                      : "border-sky-100 bg-brand-ice/70 text-[#0c4a6e] hover:border-brand-sky"
                  }`}
                >
                  {label}
                </button>
              );
            }
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            value={moduleFilter}
            onChange={(e) =>
              setModuleFilter(e.target.value as "ALL" | AuditModuleKey)
            }
            aria-label="Filter berdasarkan modul"
            className="rounded-2xl border-2 border-sky-100 bg-brand-ice/70 px-3 py-2 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
          >
            <option value="ALL">Semua Modul</option>
            {moduleOptions.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as "ALL" | UserRole)
            }
            aria-label="Filter berdasarkan role"
            className="rounded-2xl border-2 border-sky-100 bg-brand-ice/70 px-3 py-2 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
          >
            <option value="ALL">Semua Role</option>
            {roleOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-blue" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pelaku / perubahan..."
              className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-2 pr-3 pl-10 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Daftar Riwayat Audit */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-12 text-sm font-bold text-[#0c4a6e]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
          <span>Memuat riwayat audit perubahan konten...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-3xl border-[3px] border-dashed border-sky-300 bg-white p-10 text-center">
          <FileCheck2 className="mx-auto h-10 w-10 text-brand-blue" />
          <p className="mt-3 text-base font-black text-[#0c4a6e]">
            Belum ada catatan audit perubahan konten
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-600">
            Setiap kali Admin Utama atau Bidang menyimpan perubahan konten atau
            absensi rapat, jejaknya akan langsung tercatat di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const meta = ACTION_BADGE[item.action];
            const ActionIcon = meta.icon;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-[24px] border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e] sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-black ${meta.className}`}
                    >
                      <ActionIcon className="h-3 w-3" />
                      <span>{meta.label}</span>
                    </span>

                    <span className="rounded-full border border-[#0c4a6e] bg-brand-ice px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                      {item.moduleLabel}
                    </span>

                    <span className="rounded-full bg-[#0c4a6e] px-2.5 py-0.5 text-[10px] font-black text-brand-mint">
                      {item.actorRoleLabel}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                      <Clock className="h-3 w-3 text-brand-blue" />
                      {formatWibDateTime(item.createdAt)}
                    </span>
                  </div>

                  <p className="text-sm font-black text-[#0c4a6e]">
                    {item.summary}
                  </p>

                  <p className="text-xs font-bold text-slate-600">
                    Diubah oleh:{" "}
                    <span className="text-[#0c4a6e]">{item.actorName}</span>
                  </p>
                </div>

                {item.cleanedFilesCount > 0 && (
                  <div className="shrink-0">
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-brand-mint-light px-3 py-1.5 text-[11px] font-black text-emerald-900">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
                      <span>
                        {item.cleanedFilesCount} file lama dibersihkan
                      </span>
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
