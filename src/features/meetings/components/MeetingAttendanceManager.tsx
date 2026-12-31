"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardCheck,
  BarChart3,
  Eye,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  Calendar,
  Clock,
  MapPin,
  Users,
  UserPlus,
  Download,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  ATTENDANCE_STATUSES,
  AttendanceStatus,
  buildCumulativeAttendance,
  CumulativeAttendanceRow,
  MEETING_CATEGORIES,
  MeetingAttendee,
  MeetingCategory,
  MeetingSessionItem,
  RosterPresetItem,
} from "@/features/meetings/meeting-attendance.dto";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";

interface MeetingAttendanceManagerProps {
  roleLabel?: string;
  readOnly?: boolean;
  onSessionsChange?: (sessions: MeetingSessionItem[]) => void;
}

type ManagerTab = "sessions" | "rekap";
type RekapSortMode = "pct_desc" | "pct_asc" | "name_asc";

const STATUS_META: Record<
  AttendanceStatus,
  { label: string; activeClass: string; badgeClass: string }
> = {
  HADIR: {
    label: "Hadir",
    activeClass: "border-emerald-700 bg-emerald-600 text-white",
    badgeClass: "bg-emerald-100 text-emerald-900",
  },
  IZIN: {
    label: "Izin",
    activeClass: "border-sky-700 bg-[#0284c7] text-white",
    badgeClass: "bg-sky-100 text-sky-900",
  },
  SAKIT: {
    label: "Sakit",
    activeClass: "border-amber-600 bg-amber-400 text-[#0c4a6e]",
    badgeClass: "bg-amber-100 text-amber-900",
  },
  ALFA: {
    label: "Alfa",
    activeClass: "border-rose-700 bg-rose-600 text-white",
    badgeClass: "bg-rose-100 text-rose-800",
  },
};

function createEmptyMeeting(): MeetingSessionItem {
  return {
    id: "",
    title: "",
    category: "Rapat Pleno",
    meetingDate: new Date().toISOString().slice(0, 10),
    timeLabel: "15.30 WIB – Selesai",
    location: "Gedung Dakwah Muhammadiyah Pemalang",
    notes: "",
    attendees: [],
    updatedAt: new Date().toISOString(),
  };
}

function formatDateId(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function countStatuses(attendees: MeetingAttendee[]) {
  const counts: Record<AttendanceStatus, number> = {
    HADIR: 0,
    IZIN: 0,
    SAKIT: 0,
    ALFA: 0,
  };
  for (const att of attendees) {
    counts[att.status] += 1;
  }
  const total = attendees.length;
  const pct = total > 0 ? Math.round((counts.HADIR / total) * 100) : 0;
  return { counts, total, pct };
}

function sanitizeCsvCell(raw: string): string {
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsvFile(filename: string, rows: string[][]) {
  const csvContent = rows
    .map((line) => line.map(sanitizeCsvCell).join(","))
    .join("\r\n");

  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function exportSessionToCsv(session: MeetingSessionItem) {
  const header = ["No", "Nama", "Bidang/Asal", "Jabatan", "Status", "Catatan"];
  const rows = session.attendees.map((att, idx) => [
    String(idx + 1),
    att.name,
    att.division,
    att.role,
    att.status,
    att.note || "",
  ]);

  const slug = session.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  downloadCsvFile(
    `absensi-${session.meetingDate}-${slug || "rapat"}.csv`,
    [header, ...rows]
  );
}

function exportCumulativeToCsv(
  rows: CumulativeAttendanceRow[],
  categoryLabel: string
) {
  const header = [
    "No",
    "Nama Pengurus",
    "Bidang / Asal",
    "Jabatan",
    "Total Rapat Tercatat",
    "Hadir",
    "Izin",
    "Sakit",
    "Alfa",
    "Persentase Kehadiran (%)",
  ];

  const dataRows = rows.map((row, idx) => [
    String(idx + 1),
    row.name,
    row.division,
    row.role,
    String(row.totalMeetings),
    String(row.hadir),
    String(row.izin),
    String(row.sakit),
    String(row.alfa),
    `${row.attendancePct}%`,
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const suffix = categoryLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  downloadCsvFile(
    `rekap-kumulatif-absensi-${suffix || "semua"}-${today}.csv`,
    [header, ...dataRows]
  );
}

export function MeetingAttendanceManager({
  roleLabel = "Bidang Organisasi & Admin Utama",
  readOnly = false,
  onSessionsChange,
}: MeetingAttendanceManagerProps) {
  const [activeTab, setActiveTab] = useState<ManagerTab>("sessions");
  const [sessions, setSessions] = useState<MeetingSessionItem[]>([]);
  const [roster, setRoster] = useState<RosterPresetItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Filter daftar rapat
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "ALL" | MeetingCategory
  >("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filter rekap kumulatif
  const [rekapCategoryFilter, setRekapCategoryFilter] = useState<
    "ALL" | MeetingCategory
  >("ALL");
  const [rekapDivisionFilter, setRekapDivisionFilter] = useState<string>("ALL");
  const [rekapSearch, setRekapSearch] = useState("");
  const [rekapSort, setRekapSort] = useState<RekapSortMode>("pct_desc");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Modal Buat / Edit Rapat
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MeetingSessionItem>(createEmptyMeeting());
  const [includeStructureRoster, setIncludeStructureRoster] = useState(true);

  // Input Tambah Peserta Manual
  const [newAttendeeName, setNewAttendeeName] = useState("");
  const [newAttendeeDivision, setNewAttendeeDivision] = useState("");
  const [newAttendeeRole, setNewAttendeeRole] = useState("");

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await apiClient.get<{
          data: MeetingSessionItem[];
          roster: RosterPresetItem[];
        }>("/api/internal/absensi");
        setSessions(res.data);
        setRoster(res.roster ?? []);
        onSessionsChange?.(res.data);
        if (res.data[0]) setExpandedId(res.data[0].id);
      } catch (err) {
        setFeedback({ type: "error", text: getErrorMessage(err) });
      } finally {
        setIsLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistSessions = async (
    nextList: MeetingSessionItem[],
    successMsg: string
  ) => {
    if (readOnly) return false;
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await apiClient.put<{ data: MeetingSessionItem[] }>(
        "/api/internal/absensi",
        { data: nextList }
      );
      setSessions(res.data);
      onSessionsChange?.(res.data);
      setFeedback({ type: "success", text: successMsg });
      return true;
    } catch (err) {
      setFeedback({ type: "error", text: getErrorMessage(err) });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      const matchCat =
        categoryFilter === "ALL" || s.category === categoryFilter;
      const matchQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.meetingDate.includes(q) ||
        s.attendees.some((a) => a.name.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [sessions, searchQuery, categoryFilter]);

  const cumulativeBaseSessions = useMemo(
    () =>
      rekapCategoryFilter === "ALL"
        ? sessions
        : sessions.filter((s) => s.category === rekapCategoryFilter),
    [sessions, rekapCategoryFilter]
  );

  const cumulativeRows = useMemo(
    () => buildCumulativeAttendance(cumulativeBaseSessions),
    [cumulativeBaseSessions]
  );

  const divisionOptions = useMemo(() => {
    const set = new Set<string>();
    for (const row of cumulativeRows) {
      if (row.division) set.add(row.division);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "id"));
  }, [cumulativeRows]);

  const filteredCumulativeRows = useMemo(() => {
    const q = rekapSearch.trim().toLowerCase();
    const list = cumulativeRows.filter((row) => {
      if (
        rekapDivisionFilter !== "ALL" &&
        row.division !== rekapDivisionFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.division.toLowerCase().includes(q) ||
        row.role.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (rekapSort === "pct_desc") {
      sorted.sort(
        (a, b) =>
          b.attendancePct - a.attendancePct ||
          b.hadir - a.hadir ||
          a.name.localeCompare(b.name, "id")
      );
    } else if (rekapSort === "pct_asc") {
      sorted.sort(
        (a, b) =>
          a.attendancePct - b.attendancePct ||
          b.alfa - a.alfa ||
          a.name.localeCompare(b.name, "id")
      );
    } else {
      sorted.sort((a, b) => a.name.localeCompare(b.name, "id"));
    }

    return sorted;
  }, [cumulativeRows, rekapDivisionFilter, rekapSearch, rekapSort]);

  const globalStats = useMemo(() => {
    const totalMeetings = sessions.length;
    if (totalMeetings === 0) {
      return { totalMeetings: 0, avgAttendancePct: 0, latestTitle: "-" };
    }
    const sumPct = sessions.reduce(
      (sum, s) => sum + countStatuses(s.attendees).pct,
      0
    );
    return {
      totalMeetings,
      avgAttendancePct: Math.round(sumPct / totalMeetings),
      latestTitle: sessions[0]?.title || "-",
    };
  }, [sessions]);

  const openCreateModal = () => {
    if (readOnly) return;
    setEditingId(null);
    setForm(createEmptyMeeting());
    setIncludeStructureRoster(true);
    setModalOpen(true);
  };

  const openEditModal = (session: MeetingSessionItem) => {
    if (readOnly) return;
    setEditingId(session.id);
    setForm({ ...session });
    setIncludeStructureRoster(false);
    setModalOpen(true);
  };

  const handleSaveMeeting = async (e: FormEvent) => {
    e.preventDefault();
    if (readOnly) return;

    const initialAttendees: MeetingAttendee[] =
      !editingId && includeStructureRoster
        ? roster.map((r, idx) => ({
            id: `att-${Date.now()}-${idx}`,
            name: r.name,
            division: r.division,
            role: r.role,
            status: "HADIR",
          }))
        : form.attendees;

    const savedSession: MeetingSessionItem = {
      ...form,
      id: editingId || `rapat-${Date.now()}`,
      title: form.title.trim(),
      timeLabel: form.timeLabel.trim() || "15.30 WIB – Selesai",
      location:
        form.location.trim() || "Gedung Dakwah Muhammadiyah Pemalang",
      notes: form.notes?.trim() || undefined,
      attendees: initialAttendees,
      updatedAt: new Date().toISOString(),
    };

    const nextList = editingId
      ? sessions.map((s) => (s.id === editingId ? savedSession : s))
      : [savedSession, ...sessions];

    const ok = await persistSessions(
      nextList,
      editingId
        ? `Rapat "${savedSession.title}" berhasil diperbarui.`
        : `Sesi absensi "${savedSession.title}" berhasil dibuat.`
    );
    if (ok) {
      setModalOpen(false);
      setExpandedId(savedSession.id);
    }
  };

  const handleDeleteMeeting = async (session: MeetingSessionItem) => {
    if (readOnly) return;
    if (!window.confirm(`Hapus sesi absensi "${session.title}"?`)) return;
    const nextList = sessions.filter((s) => s.id !== session.id);
    await persistSessions(nextList, `Absensi "${session.title}" dihapus.`);
  };

  const handleSetAttendeeStatus = (
    sessionId: string,
    attendeeId: string,
    status: AttendanceStatus
  ) => {
    if (readOnly) return;
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return {
          ...s,
          updatedAt: new Date().toISOString(),
          attendees: s.attendees.map((a) =>
            a.id === attendeeId ? { ...a, status } : a
          ),
        };
      })
    );
  };

  const handleSetAttendeeNote = (
    sessionId: string,
    attendeeId: string,
    note: string
  ) => {
    if (readOnly) return;
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return {
          ...s,
          attendees: s.attendees.map((a) =>
            a.id === attendeeId ? { ...a, note } : a
          ),
        };
      })
    );
  };

  const handleSetAllStatus = (sessionId: string, status: AttendanceStatus) => {
    if (readOnly) return;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              updatedAt: new Date().toISOString(),
              attendees: s.attendees.map((a) => ({ ...a, status })),
            }
          : s
      )
    );
  };

  const handleLoadStructureIntoSession = (sessionId: string) => {
    if (readOnly) return;
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const existingNames = new Set(
          s.attendees.map((a) => a.name.trim().toLowerCase())
        );
        const additions: MeetingAttendee[] = roster
          .filter((r) => !existingNames.has(r.name.trim().toLowerCase()))
          .map((r, idx) => ({
            id: `att-${Date.now()}-${idx}`,
            name: r.name,
            division: r.division,
            role: r.role,
            status: "HADIR",
          }));

        return {
          ...s,
          updatedAt: new Date().toISOString(),
          attendees: [...s.attendees, ...additions],
        };
      })
    );
    setFeedback({
      type: "success",
      text: "Daftar pengurus dari Struktur PD IPM ditambahkan. Klik 'Simpan Absensi' untuk menyimpan ke database.",
    });
  };

  const handleAddManualAttendee = (sessionId: string) => {
    if (readOnly) return;
    const cleanName = newAttendeeName.trim();
    if (!cleanName) return;

    const newItem: MeetingAttendee = {
      id: `att-${Date.now()}`,
      name: cleanName,
      division: newAttendeeDivision.trim() || "Tamu / Utusan",
      role: newAttendeeRole.trim() || "Peserta",
      status: "HADIR",
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              updatedAt: new Date().toISOString(),
              attendees: [...s.attendees, newItem],
            }
          : s
      )
    );
    setNewAttendeeName("");
    setNewAttendeeDivision("");
    setNewAttendeeRole("");
  };

  const handleRemoveAttendee = (sessionId: string, attendeeId: string) => {
    if (readOnly) return;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              updatedAt: new Date().toISOString(),
              attendees: s.attendees.filter((a) => a.id !== attendeeId),
            }
          : s
      )
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>Absensi Rapat Internal</span>
            </span>
            {readOnly && (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-300 bg-sky-100 px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                <Eye className="h-3 w-3" />
                <span>Mode Pantau (Read-Only)</span>
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-black text-[#0c4a6e] sm:text-3xl">
            {readOnly
              ? "Pantauan & Rekap Absensi Rapat"
              : "Absensi Setiap Rapat"}
          </h1>
          <p className="text-xs font-bold text-slate-600 sm:text-sm">
            {readOnly
              ? `Pemantauan kehadiran rapat internal PD IPM Pemalang (dikelola oleh ${roleLabel}).`
              : `Dikelola oleh ${roleLabel}. Data tersinkronisasi 2 arah antara Bidang Organisasi dan Admin Utama (privat, tidak tampil ke publik).`}
          </p>
        </div>

        {!readOnly && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 sm:text-sm"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Buat Absensi Rapat</span>
          </button>
        )}
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e]">
          <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            Total Rapat Tercatat
          </p>
          <p className="mt-1 text-2xl font-black text-[#0c4a6e]">
            {globalStats.totalMeetings} Rapat
          </p>
        </div>
        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-brand-mint-light/70 p-4 shadow-[4px_4px_0px_#0c4a6e]">
          <p className="text-[11px] font-black uppercase tracking-wider text-emerald-900">
            Rata-Rata Kehadiran
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-950">
            {globalStats.avgAttendancePct}%
          </p>
        </div>
        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-brand-ice p-4 shadow-[4px_4px_0px_#0c4a6e]">
          <p className="text-[11px] font-black uppercase tracking-wider text-brand-blue-deep">
            Pengurus Tercatat di Rekap
          </p>
          <p className="mt-1 text-2xl font-black text-[#0c4a6e]">
            {cumulativeRows.length > 0
              ? `${cumulativeRows.length} Orang`
              : `${roster.length} Orang`}
          </p>
        </div>
      </div>

      {/* Tab Sub-Navigasi: Daftar Rapat vs Rekap Kumulatif */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("sessions")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-black transition-all ${
            activeTab === "sessions"
              ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint shadow-[3px_3px_0px_#4ade80]"
              : "border-sky-200 bg-white text-[#0c4a6e] hover:border-[#0c4a6e]"
          }`}
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          <span>Daftar Rapat ({sessions.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("rekap")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-black transition-all ${
            activeTab === "rekap"
              ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint shadow-[3px_3px_0px_#4ade80]"
              : "border-sky-200 bg-white text-[#0c4a6e] hover:border-[#0c4a6e]"
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          <span>Rekap Kumulatif Pengurus</span>
        </button>
      </div>

      {/* Notifikasi */}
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

      {/* =========================================================
          TAB 1: DAFTAR SESI RAPAT
         ========================================================= */}
      {activeTab === "sessions" && (
        <>
          {/* Filter & Pencarian */}
          <div className="flex flex-col gap-3 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[5px_5px_0px_#0c4a6e] lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["ALL", ...MEETING_CATEGORIES] as ("ALL" | MeetingCategory)[]).map(
                (cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`cursor-pointer rounded-full border-2 px-3 py-1.5 text-[11px] font-black transition-all ${
                        active
                          ? "border-[#0c4a6e] bg-[#0284c7] text-white shadow-[2px_2px_0px_#0c4a6e]"
                          : "border-sky-100 bg-brand-ice/70 text-[#0c4a6e] hover:border-brand-sky"
                      }`}
                    >
                      {cat === "ALL" ? "Semua Rapat" : cat}
                    </button>
                  );
                }
              )}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-blue" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari rapat, tempat, atau nama..."
                className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-2 pr-3 pl-10 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          {/* Daftar Sesi Rapat */}
          {isLoading ? (
            <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-12 text-sm font-bold text-[#0c4a6e]">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
              <span>Memuat data absensi rapat...</span>
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="rounded-3xl border-[3px] border-dashed border-sky-300 bg-white p-10 text-center">
              <ClipboardCheck className="mx-auto h-10 w-10 text-brand-blue" />
              <p className="mt-3 text-base font-black text-[#0c4a6e]">
                Belum ada catatan absensi rapat
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-600">
                {readOnly
                  ? "Data akan tampil otomatis setelah Bidang Organisasi atau Admin Utama mencatat absensi rapat."
                  : 'Klik tombol "Buat Absensi Rapat" di atas untuk mulai mencatat kehadiran pengurus.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSessions.map((session) => {
                const isOpen = expandedId === session.id;
                const summary = countStatuses(session.attendees);

                return (
                  <div
                    key={session.id}
                    className="overflow-hidden rounded-[26px] border-[3px] border-[#0c4a6e] bg-white shadow-[5px_5px_0px_#0c4a6e]"
                  >
                    {/* Header Kartu Rapat */}
                    <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isOpen ? null : session.id)
                        }
                        className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
                      >
                        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#0c4a6e] bg-brand-ice text-[#0c4a6e]">
                          {isOpen ? (
                            <ChevronUp className="h-5 w-5" />
                          ) : (
                            <ChevronDown className="h-5 w-5" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                              {session.category}
                            </span>
                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-emerald-900">
                              Hadir {summary.counts.HADIR}/{summary.total} (
                              {summary.pct}%)
                            </span>
                          </div>

                          <h2 className="mt-1.5 text-base font-black text-[#0c4a6e] sm:text-lg">
                            {session.title}
                          </h2>

                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-brand-blue" />
                              {formatDateId(session.meetingDate)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-brand-blue" />
                              {session.timeLabel}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                              {session.location}
                            </span>
                          </div>
                        </div>
                      </button>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => exportSessionToCsv(session)}
                          title="Unduh rekap CSV"
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-white px-3 text-xs font-black text-[#0c4a6e] hover:bg-brand-ice"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">CSV</span>
                        </button>

                        {!readOnly && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(session)}
                              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-3.5 text-xs font-black text-white shadow-[2px_2px_0px_#0c4a6e]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit Info</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMeeting(session)}
                              aria-label="Hapus rapat"
                              className="inline-flex h-9 cursor-pointer items-center rounded-full border-2 border-rose-600 bg-rose-50 px-3 text-xs font-black text-rose-700 hover:bg-rose-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Isi Lembar Absensi */}
                    {isOpen && (
                      <div className="space-y-4 border-t-2 border-sky-100 bg-brand-ice/45 p-5">
                        {session.notes && (
                          <div className="rounded-2xl border-2 border-sky-200 bg-white px-4 py-3 text-xs font-semibold text-slate-700">
                            <span className="font-black text-[#0c4a6e]">
                              Catatan Rapat:{" "}
                            </span>
                            {session.notes}
                          </div>
                        )}

                        {/* Ringkasan & Tombol Aksi Cepat */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
                            {ATTENDANCE_STATUSES.map((st) => (
                              <span
                                key={st}
                                className={`rounded-full px-2.5 py-1 ${STATUS_META[st].badgeClass}`}
                              >
                                {STATUS_META[st].label}: {summary.counts[st]}
                              </span>
                            ))}
                          </div>

                          {!readOnly && (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleLoadStructureIntoSession(session.id)
                                }
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-white px-3 py-1.5 text-[11px] font-black text-[#0c4a6e] hover:bg-brand-ice"
                              >
                                <Users className="h-3.5 w-3.5 text-brand-blue" />
                                <span>Muat Pengurus Struktur</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetAllStatus(session.id, "HADIR")
                                }
                                className="cursor-pointer rounded-full border border-emerald-600 bg-emerald-50 px-3 py-1.5 text-[11px] font-black text-emerald-900 hover:bg-emerald-100"
                              >
                                Tandai Semua Hadir
                              </button>
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() =>
                                  persistSessions(
                                    sessions,
                                    `Absensi "${session.title}" berhasil disimpan.`
                                  )
                                }
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-1.5 text-xs font-black text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] disabled:opacity-60"
                              >
                                {isSaving ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <RefreshCw className="h-3.5 w-3.5" />
                                )}
                                <span>Simpan Absensi</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Daftar Peserta */}
                        {session.attendees.length === 0 ? (
                          <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-white p-6 text-center text-xs font-bold text-slate-500">
                            {readOnly
                              ? "Belum ada peserta tercatat di sesi rapat ini."
                              : "Belum ada peserta di daftar rapat ini. Klik Muat Pengurus Struktur atau tambah peserta manual di bawah."}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {session.attendees.map((att, idx) => (
                              <div
                                key={att.id}
                                className="flex flex-col gap-2.5 rounded-2xl border-2 border-sky-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-black text-[#0c4a6e]">
                                    {idx + 1}. {att.name}
                                  </p>
                                  <p className="truncate text-[11px] font-bold text-slate-500">
                                    {att.division} • {att.role}
                                  </p>
                                </div>

                                {readOnly ? (
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`rounded-full px-3 py-1 text-[11px] font-black ${STATUS_META[att.status].badgeClass}`}
                                    >
                                      {STATUS_META[att.status].label}
                                    </span>
                                    {att.note && (
                                      <span className="rounded-xl bg-brand-ice px-2.5 py-1 text-[11px] font-bold text-slate-600">
                                        {att.note}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {ATTENDANCE_STATUSES.map((st) => {
                                      const active = att.status === st;
                                      return (
                                        <button
                                          key={st}
                                          type="button"
                                          onClick={() =>
                                            handleSetAttendeeStatus(
                                              session.id,
                                              att.id,
                                              st
                                            )
                                          }
                                          className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10px] font-black transition-all ${
                                            active
                                              ? STATUS_META[st].activeClass
                                              : "border-slate-200 bg-slate-50 text-slate-600 hover:border-[#0c4a6e]"
                                          }`}
                                        >
                                          {STATUS_META[st].label}
                                        </button>
                                      );
                                    })}

                                    <input
                                      type="text"
                                      value={att.note || ""}
                                      onChange={(e) =>
                                        handleSetAttendeeNote(
                                          session.id,
                                          att.id,
                                          e.target.value
                                        )
                                      }
                                      placeholder="Catatan..."
                                      className="w-28 rounded-xl border border-sky-200 bg-brand-ice/50 px-2.5 py-1 text-[11px] font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none sm:w-36"
                                    />

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemoveAttendee(session.id, att.id)
                                      }
                                      aria-label="Hapus peserta"
                                      className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Tambah Peserta Manual (Hanya Mode Kelola) */}
                        {!readOnly && (
                          <div className="rounded-2xl border-2 border-sky-200 bg-white p-3.5">
                            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-black uppercase text-[#0c4a6e]">
                              <UserPlus className="h-3.5 w-3.5 text-brand-blue" />
                              <span>Tambah Peserta Manual / Tamu</span>
                            </p>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                              <input
                                type="text"
                                value={newAttendeeName}
                                onChange={(e) =>
                                  setNewAttendeeName(e.target.value)
                                }
                                placeholder="Nama peserta"
                                className="rounded-xl border-2 border-sky-200 px-3 py-2 text-xs font-bold text-[#0c4a6e] sm:col-span-4"
                              />
                              <input
                                type="text"
                                value={newAttendeeDivision}
                                onChange={(e) =>
                                  setNewAttendeeDivision(e.target.value)
                                }
                                placeholder="Bidang / Asal PC"
                                className="rounded-xl border-2 border-sky-200 px-3 py-2 text-xs font-bold text-[#0c4a6e] sm:col-span-3"
                              />
                              <input
                                type="text"
                                value={newAttendeeRole}
                                onChange={(e) =>
                                  setNewAttendeeRole(e.target.value)
                                }
                                placeholder="Jabatan"
                                className="rounded-xl border-2 border-sky-200 px-3 py-2 text-xs font-bold text-[#0c4a6e] sm:col-span-3"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleAddManualAttendee(session.id)
                                }
                                className="cursor-pointer rounded-xl border-2 border-[#0c4a6e] bg-[#0284c7] px-3 py-2 text-xs font-black text-white sm:col-span-2"
                              >
                                + Tambah
                              </button>
                            </div>
                          </div>
                        )}

                        {session.updatedByName && (
                          <p className="text-right text-[11px] font-bold text-slate-500">
                            Terakhir disimpan oleh {session.updatedByName}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* =========================================================
          TAB 2: REKAP KUMULATIF KEHADIRAN PER PENGURUS
         ========================================================= */}
      {activeTab === "rekap" && (
        <div className="space-y-4">
          {/* Toolbar Filter & Ekspor CSV */}
          <div className="space-y-3 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[5px_5px_0px_#0c4a6e]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  ["ALL", ...MEETING_CATEGORIES] as ("ALL" | MeetingCategory)[]
                ).map((cat) => {
                  const active = rekapCategoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setRekapCategoryFilter(cat)}
                      className={`cursor-pointer rounded-full border-2 px-3 py-1.5 text-[11px] font-black transition-all ${
                        active
                          ? "border-[#0c4a6e] bg-[#0284c7] text-white shadow-[2px_2px_0px_#0c4a6e]"
                          : "border-sky-100 bg-brand-ice/70 text-[#0c4a6e] hover:border-brand-sky"
                      }`}
                    >
                      {cat === "ALL" ? "Semua Rapat" : cat}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={filteredCumulativeRows.length === 0}
                onClick={() =>
                  exportCumulativeToCsv(
                    filteredCumulativeRows,
                    rekapCategoryFilter === "ALL"
                      ? "semua-rapat"
                      : rekapCategoryFilter
                  )
                }
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Ekspor CSV Rekap</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <select
                value={rekapDivisionFilter}
                onChange={(e) => setRekapDivisionFilter(e.target.value)}
                aria-label="Filter bidang rekap"
                className="rounded-2xl border-2 border-sky-100 bg-brand-ice/70 px-3 py-2 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
              >
                <option value="ALL">Semua Bidang / Unsur</option>
                {divisionOptions.map((div) => (
                  <option key={div} value={div}>
                    {div}
                  </option>
                ))}
              </select>

              <select
                value={rekapSort}
                onChange={(e) =>
                  setRekapSort(e.target.value as RekapSortMode)
                }
                aria-label="Urutkan rekap"
                className="rounded-2xl border-2 border-sky-100 bg-brand-ice/70 px-3 py-2 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
              >
                <option value="pct_desc">Kehadiran Tertinggi</option>
                <option value="pct_asc">Kehadiran Terendah</option>
                <option value="name_asc">Urut Nama (A–Z)</option>
              </select>

              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-blue" />
                <input
                  type="text"
                  value={rekapSearch}
                  onChange={(e) => setRekapSearch(e.target.value)}
                  placeholder="Cari nama atau jabatan..."
                  className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-2 pr-3 pl-10 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Daftar Rekap Kumulatif */}
          {isLoading ? (
            <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-12 text-sm font-bold text-[#0c4a6e]">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
              <span>Menghitung rekap kumulatif...</span>
            </div>
          ) : filteredCumulativeRows.length === 0 ? (
            <div className="rounded-3xl border-[3px] border-dashed border-sky-300 bg-white p-10 text-center">
              <BarChart3 className="mx-auto h-10 w-10 text-brand-blue" />
              <p className="mt-3 text-base font-black text-[#0c4a6e]">
                Belum ada data rekap kehadiran
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-600">
                Rekap otomatis dihitung dari seluruh rapat yang sudah tercatat
                ({cumulativeBaseSessions.length} sesi pada filter ini).
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[26px] border-[3px] border-[#0c4a6e] bg-white shadow-[5px_5px_0px_#0c4a6e]">
              <div className="border-b-2 border-sky-100 bg-brand-ice/60 px-5 py-3 text-xs font-black text-[#0c4a6e]">
                Rekap {filteredCumulativeRows.length} pengurus dari{" "}
                {cumulativeBaseSessions.length} rapat (
                {rekapCategoryFilter === "ALL"
                  ? "Semua Jenis Rapat"
                  : rekapCategoryFilter}
                )
              </div>

              <div className="divide-y divide-sky-100">
                {filteredCumulativeRows.map((row, idx) => {
                  const pctBadgeClass =
                    row.attendancePct >= 75
                      ? "border-emerald-700 bg-emerald-100 text-emerald-900"
                      : row.attendancePct >= 50
                      ? "border-amber-600 bg-amber-100 text-amber-900"
                      : "border-rose-700 bg-rose-100 text-rose-800";

                  const barColor =
                    row.attendancePct >= 75
                      ? "bg-emerald-500"
                      : row.attendancePct >= 50
                      ? "bg-amber-400"
                      : "bg-rose-500";

                  return (
                    <div
                      key={row.key}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-ice text-[11px] font-black text-[#0c4a6e]">
                            {idx + 1}
                          </span>
                          <p className="truncate text-sm font-black text-[#0c4a6e]">
                            {row.name}
                          </p>
                        </div>
                        <p className="mt-0.5 pl-8 text-[11px] font-bold text-slate-500">
                          {row.division} • {row.role} • {row.totalMeetings}{" "}
                          rapat tercatat
                        </p>
                        <div className="mt-2 pl-8">
                          <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all ${barColor}`}
                              style={{ width: `${row.attendancePct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5 pl-8 sm:pl-0">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-black text-emerald-900">
                          H: {row.hadir}
                        </span>
                        <span className="rounded-full bg-sky-100 px-2.5 py-1 text-[11px] font-black text-sky-900">
                          I: {row.izin}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-black text-amber-900">
                          S: {row.sakit}
                        </span>
                        <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-black text-rose-800">
                          A: {row.alfa}
                        </span>
                        <span
                          className={`ml-1 rounded-full border px-3 py-1 text-xs font-black ${pctBadgeClass}`}
                        >
                          {row.attendancePct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL BUAT / EDIT INFO RAPAT (Hanya Mode Kelola) */}
      {!readOnly && (
        <AnimatePresence>
          {modalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[30px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
              >
                <div className="flex items-center justify-between bg-[#0369a1] px-6 py-4 text-white">
                  <h2 className="text-lg font-black">
                    {editingId
                      ? "Edit Informasi Rapat"
                      : "Buat Absensi Rapat Baru"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="cursor-pointer rounded-full bg-white/15 p-1.5 hover:bg-white/30"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveMeeting} className="space-y-4 p-6">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Judul / Agenda Rapat
                    </label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      placeholder="Contoh: Rapat Pleno Persiapan Taruna Melati 2"
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                        Jenis Rapat
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            category: e.target.value as MeetingCategory,
                          })
                        }
                        className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                      >
                        {MEETING_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                        Tanggal Rapat
                      </label>
                      <input
                        type="date"
                        required
                        value={form.meetingDate}
                        onChange={(e) =>
                          setForm({ ...form, meetingDate: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                        Waktu
                      </label>
                      <input
                        type="text"
                        value={form.timeLabel}
                        onChange={(e) =>
                          setForm({ ...form, timeLabel: e.target.value })
                        }
                        placeholder="15.30 WIB – Selesai"
                        className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                        Tempat / Media
                      </label>
                      <input
                        type="text"
                        value={form.location}
                        onChange={(e) =>
                          setForm({ ...form, location: e.target.value })
                        }
                        placeholder="Gedung Dakwah / Google Meet"
                        className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Catatan / Ringkasan Keputusan (Opsional)
                    </label>
                    <textarea
                      rows={3}
                      value={form.notes || ""}
                      onChange={(e) =>
                        setForm({ ...form, notes: e.target.value })
                      }
                      placeholder="Hasil penting rapat atau tindak lanjut..."
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2 text-sm font-semibold text-[#0c4a6e]"
                    />
                  </div>

                  {!editingId && roster.length > 0 && (
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-3.5 text-xs font-bold text-emerald-950">
                      <input
                        type="checkbox"
                        checked={includeStructureRoster}
                        onChange={(e) =>
                          setIncludeStructureRoster(e.target.checked)
                        }
                        className="mt-0.5 h-4 w-4 accent-[#0c4a6e]"
                      />
                      <span>
                        Otomatis isi daftar peserta dari{" "}
                        <strong>
                          {roster.length} pengurus aktif Struktur PD IPM
                        </strong>{" "}
                        (bisa langsung ubah status Hadir/Izin/Sakit/Alfa setelah
                        dibuat).
                      </span>
                    </label>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="cursor-pointer rounded-full border-2 border-slate-300 px-5 py-2.5 text-xs font-black text-slate-600"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-6 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] disabled:opacity-60"
                    >
                      {isSaving && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      <span>Simpan Rapat</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
