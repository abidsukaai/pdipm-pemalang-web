"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  MapPin,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  ChevronDown,
} from "lucide-react";
import {
  EVENT_STATUS_META,
  EventAccent,
  EventItem,
  EventStatus,
} from "@/features/events/data/events-mock";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";

const BIDANG_OPTIONS = [
  "Bidang Organisasi",
  "Bidang Perkaderan",
  "Bidang KDI",
  "Bidang PIP",
  "Bidang ASBO",
  "Bidang PKK",
  "Bidang TI",
  "Bidang LH",
  "Pimpinan Harian",
];

type StatusFilter = "ALL" | EventStatus;

const STATUS_SELECT_STYLE: Record<EventStatus, string> = {
  UPCOMING: "bg-brand-mint-light/80 text-[#0c4a6e]",
  ONGOING: "bg-amber-100 text-[#0c4a6e]",
  COMPLETED: "bg-slate-100 text-slate-700",
};

interface EventFormState {
  title: string;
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
  rundownText: string;
  accent: EventAccent;
}

const EMPTY_FORM: EventFormState = {
  title: "",
  bidang: "Bidang Organisasi",
  status: "UPCOMING",
  dayNumber: "25",
  monthShort: "JAN",
  year: "2027",
  dateLabel: "25 Januari 2027",
  timeLabel: "08.00 WIB – Selesai",
  location: "Gedung Dakwah Muhammadiyah Kab. Pemalang",
  participantsTarget: "Kader PC & PR IPM se-Kabupaten Pemalang",
  summary: "",
  rundownText:
    "Pembukaan & Sambutan\nSesi Materi & Diskusi\nPenutupan & Foto Bersama",
  accent: "blue",
};

export function AdminEventsManager() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventFormState>(EMPTY_FORM);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await apiClient.get<{
          data: EventItem[];
          updatedAt?: string;
        }>("/api/admin/content/events");
        setEvents(res.data);
        setLastUpdatedAt(res.updatedAt ?? null);
      } catch (err) {
        setFeedback({ type: "error", text: getErrorMessage(err) });
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((item) => {
      const matchStatus =
        statusFilter === "ALL" || item.status === statusFilter;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.bidang.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [events, searchQuery, statusFilter]);

  const persistEvents = async (nextList: EventItem[], successMsg: string) => {
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await apiClient.put<{
        data: EventItem[];
        updatedAt?: string;
      }>("/api/admin/content/events", {
        data: nextList,
        ...(lastUpdatedAt ? { expectedUpdatedAt: lastUpdatedAt } : {}),
      });
      setEvents(res.data);
      if (res.updatedAt) setLastUpdatedAt(res.updatedAt);
      setFeedback({ type: "success", text: successMsg });
      return true;
    } catch (err) {
      const message = getErrorMessage(err);
      if (message.includes("baru saja diubah")) {
        try {
          const fresh = await apiClient.get<{
            data: EventItem[];
            updatedAt?: string;
          }>("/api/admin/content/events");
          setEvents(fresh.data);
          setLastUpdatedAt(fresh.updatedAt ?? null);
          setFeedback({
            type: "error",
            text: "Kalender Kegiatan baru saja diubah pengurus lain. Daftar sudah otomatis disegarkan—periksa kembali lalu klik Simpan ulang.",
          });
          return false;
        } catch {
          // fallback ke pesan asli
        }
      }
      setFeedback({ type: "error", text: message });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item: EventItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      bidang: item.bidang,
      status: item.status,
      dayNumber: item.dayNumber,
      monthShort: item.monthShort,
      year: item.year,
      dateLabel: item.dateLabel,
      timeLabel: item.timeLabel,
      location: item.location,
      participantsTarget: item.participantsTarget,
      summary: item.summary,
      rundownText: item.rundownHighlights.join("\n"),
      accent: item.accent,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const rundownHighlights = form.rundownText
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);

    const newItem: EventItem = {
      id: editingId || `evt-${Date.now()}`,
      title: form.title.trim(),
      slug: form.title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-"),
      bidang: form.bidang,
      status: form.status,
      dayNumber: form.dayNumber.trim() || "01",
      monthShort: (form.monthShort.trim() || "JAN").toUpperCase(),
      year: form.year.trim() || "2027",
      dateLabel: form.dateLabel.trim(),
      timeLabel: form.timeLabel.trim(),
      location: form.location.trim(),
      participantsTarget: form.participantsTarget.trim(),
      summary: form.summary.trim(),
      rundownHighlights,
      accent: form.accent,
    };

    const nextList = editingId
      ? events.map((ev) => (ev.id === editingId ? newItem : ev))
      : [newItem, ...events];

    const ok = await persistEvents(
      nextList,
      editingId
        ? "Agenda berhasil diperbarui."
        : "Agenda baru berhasil ditambahkan."
    );
    if (ok) setModalOpen(false);
  };

  const handleStatusChange = async (
    item: EventItem,
    nextStatus: EventStatus
  ) => {
    const nextList = events.map((ev) =>
      ev.id === item.id ? { ...ev, status: nextStatus } : ev
    );
    await persistEvents(
      nextList,
      `Status "${item.title}" diubah ke ${EVENT_STATUS_META[nextStatus].label}.`
    );
  };

  const handleDelete = async (item: EventItem) => {
    if (!window.confirm(`Hapus agenda "${item.title}"?`)) return;
    const nextList = events.filter((ev) => ev.id !== item.id);
    await persistEvents(nextList, "Agenda berhasil dihapus.");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Modul */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
            <Calendar className="h-3.5 w-3.5" />
            <span>Modul Kalender</span>
          </span>
          <h1 className="mt-2 text-2xl font-black text-[#0c4a6e] sm:text-3xl">
            Kelola Agenda Kegiatan
          </h1>
          <p className="text-xs font-bold text-slate-600 sm:text-sm">
            Atur jadwal kegiatan, tempat pelaksanaan, dan ubah status agenda secara langsung.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 sm:text-sm"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Tambah Agenda Baru</span>
        </button>
      </div>

      {/* Notifikasi Status */}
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

      {/* Bar Filter Status & Pencarian */}
      <div className="flex flex-col gap-3 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[5px_5px_0px_#0c4a6e] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "ALL", label: "Semua" },
              { id: "UPCOMING", label: "Akan Datang" },
              { id: "ONGOING", label: "Berlangsung" },
              { id: "COMPLETED", label: "Selesai" },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-xs font-black transition-all ${
                  active
                    ? "border-[#0c4a6e] bg-[#0284c7] text-white shadow-[2px_2px_0px_#0c4a6e]"
                    : "border-sky-100 bg-brand-ice/70 text-[#0c4a6e] hover:border-brand-sky"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-blue" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari agenda, bidang, lokasi..."
            className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-2 pr-3 pl-10 text-xs font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {/* Daftar Kartu Agenda */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-12 text-sm font-bold text-[#0c4a6e]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-blue" />
          <span>Memuat jadwal kegiatan...</span>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-10 text-center shadow-[5px_5px_0px_#0c4a6e]">
          <p className="text-base font-black text-[#0c4a6e]">
            Belum ada agenda yang cocok.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEvents.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e] xl:flex-row xl:items-center"
            >
              {/* Kiri: Tanggal + Judul & Info */}
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-brand-mint text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e]">
                  <span className="text-lg font-black leading-none">
                    {item.dayNumber}
                  </span>
                  <span className="mt-0.5 text-[10px] font-black uppercase">
                    {item.monthShort}
                  </span>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <span className="inline-block rounded-full bg-brand-sky-light px-2.5 py-0.5 text-[11px] font-black text-[#0c4a6e]">
                    {item.bidang}
                  </span>
                  <h2 className="text-base font-black leading-snug text-[#0c4a6e]">
                    {item.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold text-slate-600">
                    <span className="shrink-0">{item.dateLabel}</span>
                    <span className="text-slate-300">•</span>
                    <span className="inline-flex min-w-0 items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span className="truncate">{item.location}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Kanan: Toolbar Aksi Sejajar 1 Baris */}
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-sky-100 pt-3 sm:flex-nowrap xl:border-t-0 xl:pt-0">
                <div className="relative">
                  <select
                    value={item.status}
                    disabled={isSaving}
                    onChange={(e) =>
                      handleStatusChange(item, e.target.value as EventStatus)
                    }
                    aria-label={`Ubah status ${item.title}`}
                    className={`h-9 w-44 cursor-pointer appearance-none rounded-full border-2 border-[#0c4a6e] pr-8 pl-3.5 text-xs font-black transition-colors focus:outline-none disabled:opacity-60 ${STATUS_SELECT_STYLE[item.status]}`}
                  >
                    <option value="UPCOMING">Akan Datang</option>
                    <option value="ONGOING">Sedang Berlangsung</option>
                    <option value="COMPLETED">Selesai</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-[#0c4a6e]" />
                </div>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => openEdit(item)}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-4 text-xs font-black text-white shadow-[2px_2px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleDelete(item)}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-rose-600 bg-rose-50 px-4 text-xs font-black text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Agenda */}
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
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[30px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
            >
              <div className="flex items-center justify-between bg-[#0369a1] px-6 py-4 text-white">
                <h2 className="text-lg font-black">
                  {editingId ? "Edit Agenda Kegiatan" : "Tambah Agenda Baru"}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 hover:bg-white/30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 p-6">
                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Judul Kegiatan
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e] focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Bidang Penyelenggara
                    </label>
                    <select
                      value={form.bidang}
                      onChange={(e) =>
                        setForm({ ...form, bidang: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                    >
                      {BIDANG_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Status Agenda
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as EventStatus,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                    >
                      <option value="UPCOMING">Akan Datang</option>
                      <option value="ONGOING">Sedang Berlangsung</option>
                      <option value="COMPLETED">Selesai</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Tgl (Angka)
                    </label>
                    <input
                      type="text"
                      value={form.dayNumber}
                      onChange={(e) =>
                        setForm({ ...form, dayNumber: e.target.value })
                      }
                      placeholder="24"
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Bulan (3 Huruf)
                    </label>
                    <input
                      type="text"
                      value={form.monthShort}
                      onChange={(e) =>
                        setForm({ ...form, monthShort: e.target.value })
                      }
                      placeholder="DES"
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Warna Kartu
                    </label>
                    <select
                      value={form.accent}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          accent: e.target.value as EventAccent,
                        })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-3 py-2 text-sm font-bold text-[#0c4a6e]"
                    >
                      <option value="blue">Biru</option>
                      <option value="sky">Biru Muda</option>
                      <option value="mint">Hijau Muda</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Tanggal Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      value={form.dateLabel}
                      onChange={(e) =>
                        setForm({ ...form, dateLabel: e.target.value })
                      }
                      placeholder="24–27 Desember 2026"
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                      Waktu Pelaksanaan
                    </label>
                    <input
                      type="text"
                      value={form.timeLabel}
                      onChange={(e) =>
                        setForm({ ...form, timeLabel: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Tempat Pelaksanaan
                  </label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-bold text-[#0c4a6e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Ringkasan Kegiatan
                  </label>
                  <textarea
                    rows={2}
                    value={form.summary}
                    onChange={(e) =>
                      setForm({ ...form, summary: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-[#0c4a6e]">
                    Sorotan Rangkaian Acara (1 Baris = 1 Poin)
                  </label>
                  <textarea
                    rows={3}
                    value={form.rundownText}
                    onChange={(e) =>
                      setForm({ ...form, rundownText: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 px-4 py-2.5 text-sm font-semibold text-[#0c4a6e]"
                  />
                </div>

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
                    <span>
                      {editingId ? "Simpan Agenda" : "Tambahkan Agenda"}
                    </span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
