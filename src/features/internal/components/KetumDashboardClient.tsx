"use client";

import { FormEvent, useMemo, useState } from "react";
import type { DispositionPriority, UserRole } from "@prisma/client";
import {
  Activity,
  Archive,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  ExternalLink,
  Send,
  Trash2,
  Users,
  Wallet,
  AlertCircle,
  Loader2,
  MessageSquareText,
} from "lucide-react";
import {
  DISPOSITION_PRIORITY_VALUES,
  DispositionItem,
  KetumExecutiveOverview,
} from "@/features/internal/internal.dto";
import { KaderBranchExplorer } from "@/features/internal/components/KaderBranchExplorer";
import { MeetingAttendanceManager } from "@/features/meetings/components/MeetingAttendanceManager";
import { ALL_INTERNAL_ROLES, ROLE_META } from "@/shared/lib/rbac";

interface KetumDashboardClientProps {
  initialOverview: KetumExecutiveOverview;
}

type KetumTab = "ringkasan" | "proker" | "absensi" | "disposisi";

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

export function KetumDashboardClient({
  initialOverview,
}: KetumDashboardClientProps) {
  const [overview] = useState<KetumExecutiveOverview>(initialOverview);
  const [dispositions, setDispositions] = useState<DispositionItem[]>(
    initialOverview.dispositions
  );
  const [activeTab, setActiveTab] = useState<KetumTab>("ringkasan");
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  // Form Disposisi Ketum
  const [targetRole, setTargetRole] = useState<UserRole>("SEKRETARIS_UMUM");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<DispositionPriority>("NORMAL");
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const selectedRoleSummary = useMemo(
    () => overview.roleBreakdown.find((r) => r.role === selectedRole) ?? null,
    [overview.roleBreakdown, selectedRole]
  );

  const selectedRoleProkers = useMemo(
    () =>
      selectedRole
        ? overview.allProkers.filter((p) => p.ownerRole === selectedRole)
        : [],
    [overview.allProkers, selectedRole]
  );

  const selectedRoleDivisionRecords = useMemo(
    () =>
      selectedRole
        ? overview.allDivisionRecords.filter(
            (r) => r.ownerRole === selectedRole
          )
        : [],
    [overview.allDivisionRecords, selectedRole]
  );

  const openRoleDetail = (role: UserRole) => {
    setActiveTab("ringkasan");
    setSelectedRole(role);
  };

  const jumpToDisposition = (role: UserRole) => {
    setTargetRole(role);
    setSelectedRole(null);
    setActiveTab("disposisi");
  };

  const handleSendDisposition = async (e: FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setFeedback(null);

    try {
      const res = await requestJson<{ item: DispositionItem; message: string }>(
        "/api/internal/disposisi",
        {
          method: "POST",
          body: JSON.stringify({
            targetRole,
            subject,
            message,
            priority,
          }),
        }
      );
      setDispositions((prev) => [res.item, ...prev]);
      setSubject("");
      setMessage("");
      setPriority("NORMAL");
      setFeedback({ type: "success", text: res.message });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengirim disposisi.",
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteDisposition = async (id: string) => {
    if (!window.confirm("Hapus catatan disposisi ini?")) return;
    try {
      await requestJson(`/api/internal/disposisi/${id}`, { method: "DELETE" });
      setDispositions((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus disposisi.",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Kartu KPI Eksekutif (Bisa Langsung Diklik untuk Membuka Data) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            setSelectedRole(null);
            setActiveTab("proker");
          }}
          className="cursor-pointer rounded-3xl border-2 border-[#0c4a6e] bg-white p-4 text-left shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase text-slate-500">
              Rata-rata Proker
            </span>
            <Activity className="h-4 w-4 text-brand-blue" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#0c4a6e]">
            {overview.totals.avgProkerProgress}%
          </p>
          <p className="mt-0.5 text-[11px] font-bold text-slate-500">
            {overview.totals.completedProker}/{overview.totals.totalProker}{" "}
            selesai • Buka →
          </p>
        </button>

        <button
          type="button"
          onClick={() => openRoleDetail("BENDAHARA_1")}
          className="cursor-pointer rounded-3xl border-2 border-[#0c4a6e] bg-emerald-50 p-4 text-left shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase text-emerald-800">
              Saldo Kas
            </span>
            <Wallet className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 truncate text-lg font-black text-emerald-950 sm:text-xl">
            {formatRupiah(overview.cashSummary.saldoAkhir)}
          </p>
          <p className="mt-0.5 text-[11px] font-bold text-emerald-800">
            {overview.cashSummary.pendingRabCount} RAB • Lihat Buku Kas →
          </p>
        </button>

        <button
          type="button"
          onClick={() => openRoleDetail("BIDANG_PERKADERAN")}
          className="cursor-pointer rounded-3xl border-2 border-[#0c4a6e] bg-sky-50 p-4 text-left shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase text-sky-900">
              Anggota IPM
            </span>
            <Users className="h-4 w-4 text-sky-700" />
          </div>
          <p className="mt-2 text-2xl font-black text-[#0c4a6e]">
            {overview.totals.totalKader}
          </p>
          <p className="mt-0.5 text-[11px] font-bold text-slate-600">
            Lihat per Cabang &amp; Ranting →
          </p>
        </button>

        <button
          type="button"
          onClick={() => openRoleDetail("SEKRETARIS_UMUM")}
          className="cursor-pointer rounded-3xl border-2 border-[#0c4a6e] bg-amber-50 p-4 text-left shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase text-amber-900">
              E-Arsip Surat
            </span>
            <Archive className="h-4 w-4 text-amber-700" />
          </div>
          <p className="mt-2 text-2xl font-black text-amber-950">
            {overview.totals.totalArsip}
          </p>
          <p className="mt-0.5 text-[11px] font-bold text-amber-800">
            {overview.totals.openDispositions} disposisi • Buka Arsip →
          </p>
        </button>
      </div>

      {/* Navigasi Tab */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: "ringkasan",
              label: "Data Pimpinan & 8 Bidang",
              icon: Activity,
            },
            {
              id: "proker",
              label: `Semua Program Kerja (${overview.allProkers.length})`,
              icon: ClipboardList,
            },
            {
              id: "absensi",
              label: "Absensi & Rekap Rapat",
              icon: ClipboardCheck,
            },
            {
              id: "disposisi",
              label: `Disposisi & Evaluasi (${dispositions.length})`,
              icon: MessageSquareText,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== "ringkasan") setSelectedRole(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-black transition-all ${
                active
                  ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint shadow-[3px_3px_0px_#4ade80]"
                  : "border-sky-200 bg-white text-[#0c4a6e] hover:border-[#0c4a6e]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* =========================================================
          TAB 1: REKAP & BUKA DATA DETAIL PER PIMPINAN / 8 BIDANG
         ========================================================= */}
      {activeTab === "ringkasan" && !selectedRole && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-slate-600">
            Klik kartu bidang atau pimpinan di bawah untuk membuka data lengkapnya (daftar anggota, arsip surat, buku kas, program kerja, dan catatan bidang).
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {overview.roleBreakdown.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => setSelectedRole(item.role)}
                className="group cursor-pointer rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 text-left shadow-[4px_4px_0px_#0c4a6e] transition-all hover:-translate-y-0.5 hover:bg-brand-ice/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-[#0c4a6e]">
                    {item.label}
                  </h3>
                  <span className="rounded-full bg-brand-mint px-2.5 py-0.5 text-[11px] font-black text-[#0c4a6e]">
                    {item.avgProgress}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-sky-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0284c7] to-brand-mint transition-all"
                    style={{ width: `${Math.min(100, item.avgProgress)}%` }}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>
                    Proker: {item.completedProker}/{item.totalProker} selesai
                  </span>
                  <span className="text-[#0c4a6e]">
                    {item.specialCount} {item.specialLabel}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-sky-100 pt-2.5 text-[11px] font-black text-brand-blue">
                  <span>Buka data {ROLE_META[item.role].shortLabel}</span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================
          DETAIL DATA BIDANG / PIMPINAN YANG SEDANG DIBUKA KETUM
         ========================================================= */}
      {activeTab === "ringkasan" && selectedRole && selectedRoleSummary && (
        <div className="space-y-5">
          {/* Header Navigasi Detail Bidang */}
          <div className="flex flex-col gap-3 rounded-3xl border-2 border-[#0c4a6e] bg-gradient-to-r from-[#0c4a6e] to-[#0369a1] p-5 text-white shadow-[5px_5px_0px_#4ade80] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-black text-white hover:bg-white/25"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Semua Bidang</span>
              </button>
              <div>
                <h2 className="text-lg font-black">
                  Data {selectedRoleSummary.label}
                </h2>
                <p className="text-xs font-semibold text-sky-200">
                  Proker {selectedRoleSummary.completedProker}/
                  {selectedRoleSummary.totalProker} selesai (
                  {selectedRoleSummary.avgProgress}%) •{" "}
                  {selectedRoleSummary.specialCount}{" "}
                  {selectedRoleSummary.specialLabel}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => jumpToDisposition(selectedRole)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2 text-xs font-black text-[#0c4a6e]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Kirim Disposisi ke Bidang Ini</span>
            </button>
          </div>

          {/* Pemindah Cepat Antar Bidang */}
          <div className="flex flex-wrap gap-1.5">
            {ALL_INTERNAL_ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRole(r)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-black transition-all ${
                  selectedRole === r
                    ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint"
                    : "border-sky-200 bg-white text-[#0c4a6e] hover:border-[#0c4a6e]"
                }`}
              >
                {ROLE_META[r].shortLabel}
              </button>
            ))}
          </div>

          {/* DATA KHUSUS: PERKADERAN */}
          {selectedRole === "BIDANG_PERKADERAN" && (
            <KaderBranchExplorer
              initialKaders={overview.allKaders}
              initialBranches={overview.branchDirectory}
              canManage={false}
            />
          )}

          {/* DATA KHUSUS: SEKRETARIS UMUM */}
          {selectedRole === "SEKRETARIS_UMUM" && (
            <div className="rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[4px_4px_0px_#0c4a6e]">
              <h3 className="text-base font-black text-[#0c4a6e]">
                E-Arsip Surat &amp; SK ({overview.allArchives.length})
              </h3>
              {overview.allArchives.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-dashed border-sky-200 p-6 text-center text-xs font-bold text-slate-500">
                  Belum ada dokumen arsip yang dicatat Sekretaris Umum.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {overview.allArchives.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-2xl border-2 border-sky-100 bg-brand-ice/40 p-4"
                    >
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black text-amber-900">
                        {a.category} • {formatDate(a.documentDate)}
                      </span>
                      <h4 className="mt-1.5 text-sm font-black text-[#0c4a6e]">
                        {a.title}
                      </h4>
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
                  ))}
                </div>
              )}
            </div>
          )}

          {/* DATA KHUSUS: BENDAHARA 1 & 2 */}
          {(selectedRole === "BENDAHARA_1" ||
            selectedRole === "BENDAHARA_2") && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border-2 border-[#0c4a6e] bg-emerald-50 p-4">
                  <p className="text-[11px] font-black uppercase text-emerald-800">
                    Total Pemasukan
                  </p>
                  <p className="mt-1 text-lg font-black text-emerald-950">
                    {formatRupiah(overview.cashSummary.totalPemasukan)}
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-[#0c4a6e] bg-rose-50 p-4">
                  <p className="text-[11px] font-black uppercase text-rose-800">
                    Total Pengeluaran
                  </p>
                  <p className="mt-1 text-lg font-black text-rose-950">
                    {formatRupiah(overview.cashSummary.totalPengeluaran)}
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice p-4">
                  <p className="text-[11px] font-black uppercase text-[#0c4a6e]">
                    Saldo Akhir
                  </p>
                  <p className="mt-1 text-lg font-black text-[#0c4a6e]">
                    {formatRupiah(overview.cashSummary.saldoAkhir)}
                  </p>
                </div>
              </div>

              <div className="rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[4px_4px_0px_#0c4a6e]">
                <h3 className="text-base font-black text-[#0c4a6e]">
                  Riwayat Transaksi Kas &amp; RAB ({overview.allCash.length})
                </h3>
                {overview.allCash.length === 0 ? (
                  <p className="mt-3 rounded-2xl border border-dashed border-sky-200 p-6 text-center text-xs font-bold text-slate-500">
                    Belum ada transaksi kas tercatat.
                  </p>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {overview.allCash.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-col gap-1.5 rounded-2xl border-2 border-sky-100 bg-brand-ice/35 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                                c.type === "PEMASUKAN"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {c.type} • {c.status}
                            </span>
                            {c.divisionRole && (
                              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                                {ROLE_META[c.divisionRole].shortLabel}
                              </span>
                            )}
                          </div>
                          <h4 className="mt-1 text-sm font-black text-[#0c4a6e]">
                            {c.title}
                          </h4>
                          <p className="text-[11px] font-bold text-slate-500">
                            {formatDate(c.txDate)} • Dicatat oleh{" "}
                            {c.createdByName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-[#0c4a6e]">
                            {formatRupiah(c.amount)}
                          </p>
                          {c.receiptUrl && (
                            <a
                              href={c.receiptUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-black text-brand-blue hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              <span>Bukti Nota</span>
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* DATA KHUSUS: 7 BIDANG LAINNYA */}
          {ROLE_META[selectedRole].divisionRecord && (
            <div className="rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[4px_4px_0px_#0c4a6e]">
              <h3 className="text-base font-black text-[#0c4a6e]">
                {ROLE_META[selectedRole].divisionRecord?.heading} (
                {selectedRoleDivisionRecords.length})
              </h3>
              {selectedRoleDivisionRecords.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-dashed border-sky-200 p-6 text-center text-xs font-bold text-slate-500">
                  Belum ada data khusus yang diinput oleh{" "}
                  {selectedRoleSummary.label}.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {selectedRoleDivisionRecords.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-2xl border-2 border-sky-100 bg-brand-ice/40 p-4"
                    >
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                        {rec.status} • {formatDate(rec.updatedAt)}
                      </span>
                      <h4 className="mt-1.5 text-sm font-black text-[#0c4a6e]">
                        {rec.title}
                      </h4>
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
                  ))}
                </div>
              )}
            </div>
          )}

          {/* DAFTAR PROGRAM KERJA BIDANG YANG SEDANG DIBUKA */}
          <div className="rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[4px_4px_0px_#0c4a6e]">
            <h3 className="text-base font-black text-[#0c4a6e]">
              Program Kerja {selectedRoleSummary.label} (
              {selectedRoleProkers.length})
            </h3>
            {selectedRoleProkers.length === 0 ? (
              <p className="mt-3 rounded-2xl border border-dashed border-sky-200 p-6 text-center text-xs font-bold text-slate-500">
                Belum ada program kerja yang tercatat untuk{" "}
                {selectedRoleSummary.label}.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {selectedRoleProkers.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col gap-2 rounded-2xl border-2 border-sky-100 bg-brand-ice/35 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                          {p.status}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                          Target: {formatDate(p.targetDate)}
                        </span>
                      </div>
                      <h4 className="mt-1 text-sm font-black text-[#0c4a6e]">
                        {p.title}
                      </h4>
                      <p className="mt-0.5 text-xs font-semibold text-slate-600">
                        {p.description}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="text-lg font-black text-[#0c4a6e]">
                        {p.progressPct}%
                      </span>
                      {p.budgetPlan !== null && (
                        <p className="text-[11px] font-bold text-slate-500">
                          RAB: {formatRupiah(p.budgetPlan)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SEMUA PROGRAM KERJA */}
      {activeTab === "proker" && (
        <div className="rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e]">
          <h2 className="text-base font-black text-[#0c4a6e]">
            Seluruh Program Kerja (Pimpinan &amp; 8 Bidang)
          </h2>

          {overview.allProkers.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-sky-200 bg-brand-ice/50 p-6 text-center text-xs font-bold text-slate-500">
              Belum ada program kerja yang diinput oleh pimpinan atau bidang.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {overview.allProkers.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col gap-2 rounded-2xl border-2 border-sky-100 bg-brand-ice/40 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openRoleDetail(p.ownerRole)}
                        className="cursor-pointer rounded-full bg-[#0c4a6e] px-2.5 py-0.5 text-[10px] font-black text-brand-mint hover:brightness-110"
                      >
                        {ROLE_META[p.ownerRole].shortLabel}
                      </button>
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                        {p.status}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        Target: {formatDate(p.targetDate)}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-black text-[#0c4a6e]">
                      {p.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-slate-600">
                      {p.description}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-lg font-black text-[#0c4a6e]">
                      {p.progressPct}%
                    </span>
                    {p.budgetPlan !== null && (
                      <p className="text-[11px] font-bold text-slate-500">
                        RAB: {formatRupiah(p.budgetPlan)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PANTAUAN & REKAP ABSENSI RAPAT (READ-ONLY) */}
      {activeTab === "absensi" && (
        <MeetingAttendanceManager
          roleLabel="Bidang Organisasi & Admin Utama"
          readOnly
        />
      )}

      {/* TAB 4: KIRIM & PANTAU DISPOSISI */}
      {activeTab === "disposisi" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSendDisposition}
            className="space-y-4 rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] lg:col-span-5"
          >
            <h2 className="text-base font-black text-[#0c4a6e]">
              Kirim Catatan Evaluasi / Disposisi
            </h2>

            {feedback && (
              <div
                className={`flex items-start gap-2 rounded-2xl border-2 p-3 text-xs font-bold ${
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

            <div>
              <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                Tujuan Pimpinan / Bidang
              </label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value as UserRole)}
                className="w-full rounded-xl border-2 border-sky-200 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
              >
                {ALL_INTERNAL_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_META[r].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                Prioritas
              </label>
              <div className="flex gap-2">
                {DISPOSITION_PRIORITY_VALUES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`flex-1 cursor-pointer rounded-xl border-2 py-2 text-xs font-black ${
                      priority === p
                        ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint"
                        : "border-sky-200 bg-white text-[#0c4a6e]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                Subjek / Perihal
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Contoh: Pendataan Anggota Ranting Semester Ini"
                className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-black uppercase text-[#0c4a6e]">
                Isi Instruksi / Evaluasi
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan arahan, target waktu, atau catatan evaluasi..."
                className="w-full rounded-xl border-2 border-sky-200 px-3.5 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint py-3 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>Kirim Disposisi</span>
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {dispositions.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-sky-200 bg-white p-8 text-center text-xs font-bold text-slate-500">
                Belum ada disposisi yang dikirim.
              </div>
            ) : (
              dispositions.map((d) => (
                <div
                  key={d.id}
                  className="rounded-3xl border-2 border-[#0c4a6e] bg-white p-5 shadow-[4px_4px_0px_#0c4a6e]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#0c4a6e] px-2.5 py-0.5 text-[10px] font-black text-brand-mint">
                        Ke: {ROLE_META[d.targetRole].label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                          d.priority === "SEGERA"
                            ? "bg-rose-100 text-rose-700"
                            : d.priority === "PENTING"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-sky-100 text-sky-800"
                        }`}
                      >
                        {d.priority}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-emerald-800">
                        {d.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteDisposition(d.id)}
                      aria-label="Hapus disposisi"
                      className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h3 className="mt-2.5 text-sm font-black text-[#0c4a6e]">
                    {d.subject}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-slate-600">
                    {d.message}
                  </p>

                  {d.replyNote && (
                    <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-900">
                      <span className="block text-[10px] font-black uppercase text-emerald-700">
                        Tindak Lanjut Bidang:
                      </span>
                      {d.replyNote}
                    </div>
                  )}

                  <p className="mt-2 text-[10px] font-bold text-slate-400">
                    Dikirim {formatDate(d.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
