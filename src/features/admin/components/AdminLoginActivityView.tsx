"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { UserRole } from "@prisma/client";
import {
  Activity,
  CheckCircle2,
  ShieldAlert,
  LogOut,
  RefreshCw,
  Download,
  Trash2,
  Search,
  Loader2,
  AlertCircle,
  Monitor,
  Globe,
  Clock,
  UserCheck,
  X,
} from "lucide-react";
import {
  LoginActivityItem,
  LoginActivitySummary,
  LoginEventStatus,
  MAX_LOGIN_ACTIVITY_LOGS,
} from "@/features/auth/login-activity.dto";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";
import { ROLE_META } from "@/shared/lib/rbac";

const EMPTY_SUMMARY: LoginActivitySummary = {
  totalRecorded: 0,
  successToday: 0,
  failedToday: 0,
  totalFailed: 0,
  latestActiveUser: null,
};

const STATUS_BADGE: Record<
  LoginEventStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  SUCCESS: {
    label: "Berhasil",
    className: "border-emerald-700 bg-emerald-100 text-emerald-900",
    icon: CheckCircle2,
  },
  FAILED: {
    label: "Gagal",
    className: "border-rose-700 bg-rose-100 text-rose-800",
    icon: ShieldAlert,
  },
  LOGOUT: {
    label: "Logout",
    className: "border-sky-700 bg-sky-100 text-[#0c4a6e]",
    icon: LogOut,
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

function exportLogsToCsv(items: LoginActivityItem[]) {
  const header = [
    "No",
    "Waktu (WIB)",
    "Status",
    "Nama Akun",
    "Role",
    "Email / Username",
    "Keterangan",
    "Perangkat & Browser",
    "Alamat IP",
  ];

  const rows = items.map((item, idx) => [
    String(idx + 1),
    formatWibDateTime(item.createdAt),
    STATUS_BADGE[item.status].label,
    item.userName || "Tidak Dikenal",
    item.roleLabel || item.role || "-",
    item.identifier,
    item.reason || "-",
    item.deviceSummary,
    item.ipAddress,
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
  link.download = `aktivitas-login-pdipm-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function AdminLoginActivityView() {
  const [items, setItems] = useState<LoginActivityItem[]>([]);
  const [summary, setSummary] = useState<LoginActivitySummary>(EMPTY_SUMMARY);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const [statusFilter, setStatusFilter] = useState<"ALL" | LoginEventStatus>(
    "ALL"
  );
  const [roleFilter, setRoleFilter] = useState<"ALL" | "UNKNOWN" | UserRole>(
    "ALL"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadLogs = useCallback(async (silent = false) => {
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const res = await apiClient.get<{
        items: LoginActivityItem[];
        summary: LoginActivitySummary;
      }>("/api/admin/activity");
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
    loadLogs(false);
  }, [loadLogs]);

  const handleClearLogs = async () => {
    if (
      !window.confirm(
        "Hapus seluruh riwayat aktivitas login yang tersimpan? Tindakan ini tidak dapat dibatalkan."
      )
    ) {
      return;
    }

    setIsClearing(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/activity", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.detail || data?.error || `Gagal membersihkan log (${res.status}).`
        );
      }

      setItems([]);
      setSummary(EMPTY_SUMMARY);
      setFeedback({
        type: "success",
        text: data?.message || "Riwayat aktivitas login dibersihkan.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal membersihkan log.",
      });
    } finally {
      setIsClearing(false);
    }
  };

  const roleOptions = useMemo(() => {
    return Object.values(ROLE_META).map((meta) => ({
      value: meta.role,
      label: meta.label,
    }));
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (roleFilter === "UNKNOWN" && item.role) return false;
      if (roleFilter !== "ALL" && roleFilter !== "UNKNOWN" && item.role !== roleFilter) {
        return false;
      }
      if (!q) return true;

      return (
        item.identifier.toLowerCase().includes(q) ||
        (item.userName ?? "").toLowerCase().includes(q) ||
        (item.roleLabel ?? "").toLowerCase().includes(q) ||
        (item.reason ?? "").toLowerCase().includes(q) ||
        item.deviceSummary.toLowerCase().includes(q) ||
        item.ipAddress.toLowerCase().includes(q)
      );
    });
  }, [items, statusFilter, roleFilter, searchQuery]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
            <Activity className="h-3.5 w-3.5" />
            <span>Keamanan &amp; Audit Sesi</span>
          </span>
          <h1 className="mt-2 text-2xl font-black text-[#0c4a6e] sm:text-3xl">
            Aktivitas Login Internal
          </h1>
          <p className="text-xs font-bold text-slate-600 sm:text-sm">
            Pantau seluruh aktivitas login berhasil, percobaan gagal, dan logout
            dari 13 akun (menyimpan hingga {MAX_LOGIN_ACTIVITY_LOGS} riwayat terbaru).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isRefreshing || isLoading}
            onClick={() => loadLogs(true)}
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
            onClick={() => exportLogsToCsv(filteredItems)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Ekspor CSV</span>
          </button>

          <button
            type="button"
            disabled={isClearing || items.length === 0}
            onClick={handleClearLogs}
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
            Login Berhasil Hari Ini
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-950">
            {summary.successToday}
          </p>
        </div>

        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-rose-50 p-4 shadow-[4px_4px_0px_#0c4a6e]">
          <p className="text-[11px] font-black uppercase tracking-wider text-rose-800">
            Percobaan Gagal Hari Ini
          </p>
          <p className="mt-1 text-2xl font-black text-rose-950">
            {summary.failedToday}
            <span className="ml-1.5 text-xs font-bold text-rose-700">
              (total {summary.totalFailed})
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
              / {MAX_LOGIN_ACTIVITY_LOGS}
            </span>
          </p>
        </div>

        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-brand-ice p-4 shadow-[4px_4px_0px_#0c4a6e]">
          <p className="text-[11px] font-black uppercase tracking-wider text-brand-blue-deep">
            Akun Terakhir Aktif
          </p>
          {summary.latestActiveUser ? (
            <div className="mt-1">
              <p className="truncate text-sm font-black text-[#0c4a6e]">
                {summary.latestActiveUser.userName}
              </p>
              <p className="truncate text-[11px] font-bold text-brand-blue">
                {summary.latestActiveUser.roleLabel}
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
          {(["ALL", "SUCCESS", "FAILED", "LOGOUT"] as const).map((st) => {
            const active = statusFilter === st;
            const label =
              st === "ALL" ? "Semua" : STATUS_BADGE[st].label;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-[11px] font-black transition-all ${
                  active
                    ? "border-[#0c4a6e] bg-[#0284c7] text-white shadow-[2px_2px_0px_#0c4a6e]"
                    : "border-sky-100 bg-brand-ice/70 text-[#0c4a6e] hover:border-brand-sky"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as "ALL" | "UNKNOWN" | UserRole)
            }
            aria-label="Filter berdasarkan role"
            className="rounded-2xl border-2 border-sky-100 bg-brand-ice/70 px-3 py-2 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
          >
            <option value="ALL">Semua Role</option>
            <option value="UNKNOWN">Akun Tidak Dikenal</option>
            {roleOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-blue" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, email, IP..."
              className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-2 pr-3 pl-10 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Daftar Riwayat Aktivitas */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-12 text-sm font-bold text-[#0c4a6e]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
          <span>Memuat riwayat aktivitas login...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-3xl border-[3px] border-dashed border-sky-300 bg-white p-10 text-center">
          <UserCheck className="mx-auto h-10 w-10 text-brand-blue" />
          <p className="mt-3 text-base font-black text-[#0c4a6e]">
            Belum ada catatan aktivitas login yang sesuai
          </p>
          <p className="mt-1 text-xs font-semibold text-slate-600">
            Riwayat akan muncul otomatis setiap kali ada akun yang login, gagal
            login, atau logout dari portal.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const meta = STATUS_BADGE[item.status];
            const StatusIcon = meta.icon;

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
                      <StatusIcon className="h-3 w-3" />
                      <span>{meta.label}</span>
                    </span>

                    <span className="rounded-full bg-[#0c4a6e] px-2.5 py-0.5 text-[10px] font-black text-brand-mint">
                      {item.roleLabel || item.role || "Tidak Dikenal"}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                      <Clock className="h-3 w-3 text-brand-blue" />
                      {formatWibDateTime(item.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p className="text-sm font-black text-[#0c4a6e]">
                      {item.userName || "Percobaan Akun Tidak Dikenal"}
                    </p>
                    <p className="truncate font-mono text-xs font-bold text-slate-500">
                      ({item.identifier})
                    </p>
                  </div>

                  {item.reason && (
                    <p
                      className={`text-xs font-bold ${
                        item.status === "FAILED"
                          ? "text-rose-700"
                          : "text-slate-600"
                      }`}
                    >
                      Keterangan: {item.reason}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-sky-100 pt-2.5 text-[11px] font-bold text-slate-600 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-ice px-2.5 py-1 text-[#0c4a6e]">
                    <Monitor className="h-3.5 w-3.5 text-brand-blue" />
                    <span>{item.deviceSummary}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-2.5 py-1 font-mono text-slate-700">
                    <Globe className="h-3.5 w-3.5 text-slate-500" />
                    <span>{item.ipAddress}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
