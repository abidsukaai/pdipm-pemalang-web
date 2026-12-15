"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  Search,
  Share2,
  Check,
  X,
  Users,
  Sparkles,
  CheckCircle2,
  Filter,
  MessageCircle,
} from "lucide-react";
import {
  EVENT_STATUS_META,
  EVENTS_DATA,
  EventItem,
  EventStatus,
} from "@/features/events/data/events-mock";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

interface EventsPageViewProps {
  initialEvents?: EventItem[];
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 24,
};

type FilterTab = "ALL" | EventStatus;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "ALL", label: "Semua Agenda" },
  { id: "UPCOMING", label: "Akan Datang" },
  { id: "ONGOING", label: "Berlangsung" },
  { id: "COMPLETED", label: "Selesai" },
];

const CARD_STYLE: Record<
  EventItem["accent"],
  {
    headerBg: string;
    datePill: string;
  }
> = {
  blue: {
    headerBg: "from-[#0c4a6e] via-[#0369a1] to-[#0284c7]",
    datePill: "bg-brand-mint text-[#0c4a6e]",
  },
  sky: {
    headerBg: "from-[#0369a1] via-[#0284c7] to-[#38bdf8]",
    datePill: "bg-white text-[#0c4a6e]",
  },
  mint: {
    headerBg: "from-[#065f46] via-[#0284c7] to-[#0ea5e9]",
    datePill: "bg-brand-mint text-[#0c4a6e]",
  },
};

export function EventsPageView({
  initialEvents = EVENTS_DATA,
}: EventsPageViewProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [selectedBidang, setSelectedBidang] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const bidangOptions = useMemo(() => {
    const unique = Array.from(new Set(initialEvents.map((e) => e.bidang)));
    return ["ALL", ...unique];
  }, [initialEvents]);

  const statusCounts = useMemo(() => {
    return {
      ALL: initialEvents.length,
      UPCOMING: initialEvents.filter((e) => e.status === "UPCOMING").length,
      ONGOING: initialEvents.filter((e) => e.status === "ONGOING").length,
      COMPLETED: initialEvents.filter((e) => e.status === "COMPLETED").length,
    };
  }, [initialEvents]);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return initialEvents.filter((item) => {
      const matchStatus = activeTab === "ALL" || item.status === activeTab;
      const matchBidang =
        selectedBidang === "ALL" || item.bidang === selectedBidang;
      const matchQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.bidang.toLowerCase().includes(query);

      return matchStatus && matchBidang && matchQuery;
    });
  }, [initialEvents, activeTab, selectedBidang, searchQuery]);

  const getShareUrl = (item: EventItem) => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/kegiatan#${item.slug}`;
  };

  const handleCopyLink = async (item: EventItem) => {
    try {
      await navigator.clipboard.writeText(getShareUrl(item));
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const handleShareWhatsApp = (item: EventItem) => {
    const text = `*${item.title}*\n📅 ${item.dateLabel}\n📍 ${item.location}\n\nInfo lengkap PD IPM Pemalang:\n${getShareUrl(item)}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="w-full pb-12">
      {/* 1. HERO BANNER */}
      <section className="relative -mt-20 overflow-hidden bg-gradient-to-br from-[#0369a1] via-[#0284c7] to-[#38bdf8] pt-28 pb-20 text-white sm:pt-32 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="animate-footer-glow-primary absolute -top-20 -left-20 h-[26rem] w-[26rem] rounded-full bg-brand-mint/35 blur-[110px]" />
          <div className="animate-footer-glow-secondary absolute -bottom-24 right-0 h-[26rem] w-[26rem] rounded-full bg-sky-200/35 blur-[110px]" />
          <div
            className="absolute inset-0 opacity-12"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 right-6 opacity-25 sm:right-14"
        >
          <AsteriskOrnament
            className="h-24 w-24 sm:h-32 sm:w-32"
            variant="white"
            speed="slow"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl space-y-5"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Kalender Gerakan</span>
              </span>
              <span className="rounded-full border border-white/40 bg-white/15 px-3.5 py-1 text-xs font-extrabold text-white backdrop-blur-md">
                Periode 2025–2027
              </span>
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Agenda &amp; Kegiatan{" "}
              <span className="bg-gradient-to-r from-white via-sky-100 to-brand-mint bg-clip-text text-transparent">
                PD IPM Pemalang
              </span>
            </h1>

            <p className="text-sm font-semibold leading-relaxed text-sky-50 sm:text-base">
              Pantau jadwal perkaderan, kajian pelajar, aksi lingkungan, hingga konsolidasi organisasi di Kabupaten Pemalang. Klik kartu agenda untuk melihat detail dan membagikannya.
            </p>
          </motion.div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-0 w-full overflow-hidden leading-none">
          <svg
            className="block h-10 w-full sm:h-14"
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              fill="#f8fafc"
              d="M0,45 C360,105 1080,-5 1440,55 L1440,100 L0,100 Z"
            />
          </svg>
        </div>
      </section>

      {/* 2. FILTER STATUS, BIDANG & PENCARIAN */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="space-y-4 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-4 shadow-[6px_6px_0px_#0c4a6e] sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {FILTER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-black transition-all sm:text-sm ${
                    active
                      ? "border-[#0c4a6e] bg-gradient-to-r from-[#0369a1] to-[#0284c7] text-white shadow-[3px_3px_0px_#0c4a6e]"
                      : "border-sky-100 bg-brand-ice/70 text-[#0c4a6e] hover:border-brand-sky"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                      active
                        ? "bg-brand-mint text-[#0c4a6e]"
                        : "bg-white text-brand-blue"
                    }`}
                  >
                    {statusCounts[tab.id]}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-12">
            <div className="relative sm:col-span-7">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-blue" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama kegiatan atau tempat pelaksanaan..."
                aria-label="Cari kegiatan"
                className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/60 py-2.5 pr-10 pl-11 text-sm font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-brand-blue focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-slate-200/80 p-1 text-slate-600 hover:bg-slate-300"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="relative sm:col-span-5">
              <Filter className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-emerald-700" />
              <select
                value={selectedBidang}
                onChange={(e) => setSelectedBidang(e.target.value)}
                aria-label="Filter bidang penyelenggara"
                className="w-full cursor-pointer appearance-none rounded-2xl border-2 border-sky-100 bg-brand-mint-light/50 py-2.5 pr-8 pl-11 text-sm font-extrabold text-[#0c4a6e] focus:border-brand-blue focus:bg-white focus:outline-none"
              >
                {bidangOptions.map((bidang) => (
                  <option key={bidang} value={bidang}>
                    {bidang === "ALL" ? "Semua Bidang Penyelenggara" : bidang}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DAFTAR KARTU AGENDA */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {filteredEvents.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-8 text-center shadow-[6px_6px_0px_#0c4a6e]">
            <p className="text-lg font-black text-[#0c4a6e]">
              Belum ada agenda yang cocok
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              Coba ubah filter status, pilih semua bidang, atau hapus kata kunci pencarian.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("ALL");
                setSelectedBidang("ALL");
                setSearchQuery("");
              }}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((item, idx) => {
              const statusMeta = EVENT_STATUS_META[item.status];
              const cardTheme = CARD_STYLE[item.accent];

              return (
                <motion.article
                  key={item.id}
                  id={item.slug}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: (idx % 3) * 0.06 }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  className="group flex flex-col justify-between overflow-hidden rounded-[28px] border-[3px] border-[#0c4a6e] bg-white shadow-[6px_6px_0px_#0c4a6e]"
                >
                  <div
                    onClick={() => setSelectedEvent(item)}
                    className={`cursor-pointer bg-gradient-to-br p-5 text-white ${cardTheme.headerBg}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-15 w-15 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] ${cardTheme.datePill}`}
                      >
                        <span className="text-xl font-black leading-none">
                          {item.dayNumber}
                        </span>
                        <span className="mt-0.5 text-[10px] font-black uppercase tracking-wider">
                          {item.monthShort}
                        </span>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-black ${statusMeta.badgeBg}`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${statusMeta.dotColor} ${
                              item.status !== "COMPLETED" ? "animate-pulse" : ""
                            }`}
                          />
                          {statusMeta.label}
                        </span>

                        <span className="rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold text-white backdrop-blur-xs">
                          {item.bidang}
                        </span>
                      </div>
                    </div>

                    <h2 className="mt-4 text-lg font-black leading-snug text-white group-hover:underline">
                      {item.title}
                    </h2>
                  </div>

                  <div
                    onClick={() => setSelectedEvent(item)}
                    className="flex-1 cursor-pointer space-y-2.5 p-5 text-xs font-bold text-slate-700"
                  >
                    <div className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 shrink-0 text-brand-blue" />
                      <span>{item.dateLabel}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 shrink-0 text-brand-blue" />
                      <span>{item.timeLabel}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span className="leading-snug">{item.location}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t-2 border-sky-100 bg-brand-ice/50 px-5 py-3.5">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      transition={SPRING}
                      onClick={() => setSelectedEvent(item)}
                      className="flex-1 cursor-pointer rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] py-2 text-center text-xs font-black text-white shadow-[2px_2px_0px_#0c4a6e] transition-colors hover:bg-[#0369a1]"
                    >
                      Lihat Detail
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.92 }}
                      transition={SPRING}
                      onClick={() => handleCopyLink(item)}
                      aria-label={`Salin tautan ${item.title}`}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-2 text-xs font-black text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e]"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Disalin</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3.5 w-3.5" />
                          <span>Share</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* MODAL DETAIL KEGIATAN */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedEvent(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={SPRING}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[30px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
            >
              <div
                className={`bg-gradient-to-r p-6 text-white ${
                  CARD_STYLE[selectedEvent.accent].headerBg
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-black ${
                        EVENT_STATUS_META[selectedEvent.status].badgeBg
                      }`}
                    >
                      {EVENT_STATUS_META[selectedEvent.status].label}
                    </span>
                    <span className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-extrabold">
                      {selectedEvent.bidang}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    aria-label="Tutup modal agenda"
                    className="rounded-full border border-white/40 bg-white/15 p-1.5 text-white hover:bg-white/30"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="mt-4 text-xl font-black leading-snug sm:text-2xl">
                  {selectedEvent.title}
                </h3>
              </div>

              <div className="space-y-5 p-6">
                <p className="text-sm font-semibold leading-relaxed text-slate-600">
                  {selectedEvent.summary}
                </p>

                <div className="space-y-2.5 rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice p-4 text-xs font-bold text-[#0c4a6e] sm:text-sm">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 shrink-0 text-brand-blue" />
                    <span>{selectedEvent.dateLabel}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-brand-blue" />
                    <span>{selectedEvent.timeLabel}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{selectedEvent.location}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                    <span>Peserta: {selectedEvent.participantsTarget}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                    Sorotan Rangkaian Acara
                  </p>
                  <ul className="space-y-2 text-xs font-bold text-slate-700 sm:text-sm">
                    {selectedEvent.rundownHighlights.map((point, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleShareWhatsApp(selectedEvent)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Bagikan ke WhatsApp</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleCopyLink(selectedEvent)}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-5 py-2.5 text-xs font-black text-white shadow-[3px_3px_0px_#0c4a6e] sm:text-sm"
                  >
                    {copiedId === selectedEvent.id ? (
                      <>
                        <Check className="h-4 w-4 text-brand-mint" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4" />
                        <span>Salin Link</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}