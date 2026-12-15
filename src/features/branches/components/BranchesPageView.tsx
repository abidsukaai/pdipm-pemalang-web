"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Building,
  School,
  Home,
  Sparkles,
  X,
  ArrowRight,
  FileText,
  Layers,
} from "lucide-react";
import {
  CABANG_DATA,
  CabangItem,
  RantingBaseType,
  RantingItem,
  SubRegion,
} from "@/features/branches/data/branches-mock";
import { CabangAccordionCard } from "@/features/branches/components/CabangAccordionCard";
import { RantingDetailModal } from "@/features/branches/components/RantingDetailModal";
import {
  OfficerPreviewModal,
  SelectedOfficerPreview,
} from "@/features/branches/components/OfficerPreviewModal";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

interface BranchesPageViewProps {
  initialCabangList?: CabangItem[];
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 24,
};

type ViewMode = "cabang" | "ranting";
type RantingTypeFilter = "ALL" | RantingBaseType;
type SubFilter = "ALL" | SubRegion;

const SUB_TABS: SubFilter[] = [
  "ALL",
  "Sub Timur",
  "Sub Tengah",
  "Sub Selatan",
];

export function BranchesPageView({
  initialCabangList = CABANG_DATA,
}: BranchesPageViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("cabang");
  const [typeFilter, setTypeFilter] = useState<RantingTypeFilter>("ALL");
  const [subFilter, setSubFilter] = useState<SubFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<string[]>(
    initialCabangList[0] ? [initialCabangList[0].id] : []
  );
  const [selectedRanting, setSelectedRanting] = useState<{
    ranting: RantingItem;
    parentCabang: CabangItem;
  } | null>(null);
  const [selectedOfficer, setSelectedOfficer] =
    useState<SelectedOfficerPreview | null>(null);
  const [previewSkCabang, setPreviewSkCabang] = useState<CabangItem | null>(
    null
  );

  const totalAllRantings = useMemo(
    () => initialCabangList.reduce((sum, pc) => sum + pc.rantings.length, 0),
    [initialCabangList]
  );

  const filteredCabangEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return initialCabangList
      .map((pc) => {
        const matchSub = subFilter === "ALL" || pc.sub === subFilter;
        if (!matchSub) return null;

        const pcMatchesQuery =
          !query ||
          pc.name.toLowerCase().includes(query) ||
          pc.kecamatan.toLowerCase().includes(query) ||
          pc.sub.toLowerCase().includes(query) ||
          pc.bph.some((o) => o.name.toLowerCase().includes(query));

        const matchingRantings = pc.rantings.filter((r) => {
          const matchType = typeFilter === "ALL" || r.baseType === typeFilter;
          const rantingMatchesQuery =
            !query ||
            r.name.toLowerCase().includes(query) ||
            r.pengurusUmum.some((o) => o.name.toLowerCase().includes(query));

          return matchType && (pcMatchesQuery || rantingMatchesQuery);
        });

        if (typeFilter !== "ALL" && matchingRantings.length === 0) return null;
        if (query && !pcMatchesQuery && matchingRantings.length === 0)
          return null;

        return {
          cabang: pc,
          visibleRantings: matchingRantings,
        };
      })
      .filter(
        (
          entry
        ): entry is { cabang: CabangItem; visibleRantings: RantingItem[] } =>
          entry !== null
      );
  }, [initialCabangList, searchQuery, typeFilter, subFilter]);

  const flatFilteredRantings = useMemo(() => {
    return filteredCabangEntries.flatMap(({ cabang, visibleRantings }) =>
      visibleRantings.map((ranting) => ({ ranting, parentCabang: cabang }))
    );
  }, [filteredCabangEntries]);

  const toggleCabang = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExpandAll = () => {
    setExpandedIds(filteredCabangEntries.map((item) => item.cabang.id));
  };

  const handleCollapseAll = () => {
    setExpandedIds([]);
  };

  return (
    <div className="w-full pb-14">
      {/* 1. HERO BANNER + KARTU STATISTIK MELAYANG */}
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

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-5 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Jejaring Teritorial</span>
                </span>
                <span className="rounded-full border border-white/40 bg-white/15 px-3.5 py-1 text-xs font-extrabold text-white backdrop-blur-md">
                  Kabupaten Pemalang
                </span>
              </div>

              <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
                Direktori{" "}
                <span className="bg-gradient-to-r from-white via-sky-100 to-brand-mint bg-clip-text text-transparent">
                  PC &amp; PR IPM
                </span>
              </h1>

              <p className="text-sm font-semibold leading-relaxed text-sky-50 sm:text-base">
                Klik kolom Pimpinan Cabang (PC) untuk membuka struktur BPH dan SK Kepengurusan, lalu klik foto pengurus atau Pimpinan Ranting (PR) untuk melihat profil lengkapnya.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="relative mx-auto w-full max-w-md py-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-5 -left-6 z-0"
                >
                  <AsteriskOrnament
                    className="h-24 w-24 drop-shadow-[0_6px_14px_rgba(12,74,110,0.35)] sm:h-28 sm:w-28"
                    variant="gradient"
                  />
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-5 -bottom-2 z-0"
                >
                  <AsteriskOrnament
                    className="h-20 w-20 drop-shadow-[0_6px_14px_rgba(12,74,110,0.35)] sm:h-24 sm:w-24"
                    variant="solid-mint"
                    reverse
                  />
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 -right-3 z-0 opacity-75"
                >
                  <AsteriskOrnament
                    className="h-12 w-12"
                    variant="white"
                    speed="slow"
                  />
                </div>

                <motion.div
                  animate={{
                    y: [0, -10, 0],
                    rotate: [-1, 1, -1],
                  }}
                  transition={{
                    duration: 5.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  whileHover={{ scale: 1.02 }}
                  className="relative z-10 rounded-[30px] border-[3px] border-[#0c4a6e] bg-white/95 p-5 text-[#0c4a6e] shadow-[8px_8px_0px_#0c4a6e] backdrop-blur-md"
                >
                  <div className="mb-4 flex items-center justify-between border-b-2 border-sky-100 pb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-brand-blue-deep">
                      <Layers className="h-4 w-4 text-emerald-600" />
                      <span>Data Jejaring Aktif</span>
                    </span>
                    <span className="rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                      Live Direktori
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice p-4 shadow-[3px_3px_0px_#0c4a6e]">
                      <Building className="h-6 w-6 text-brand-blue" />
                      <p className="mt-2.5 text-3xl font-black text-[#0369a1]">
                        {initialCabangList.length}
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-slate-700">
                        Pimpinan Cabang (PC)
                      </p>
                    </div>

                    <div className="rounded-2xl border-2 border-[#0c4a6e] bg-brand-mint-light/80 p-4 shadow-[3px_3px_0px_#0c4a6e]">
                      <School className="h-6 w-6 text-emerald-700" />
                      <p className="mt-2.5 text-3xl font-black text-emerald-800">
                        {totalAllRantings}+
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-slate-700">
                        Pimpinan Ranting (PR)
                      </p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  aria-hidden="true"
                  animate={{
                    scaleX: [1, 0.86, 1],
                    opacity: [0.32, 0.18, 0.32],
                  }}
                  transition={{
                    duration: 5.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="mx-auto mt-5 h-3.5 w-[78%] rounded-full bg-[#082f49] blur-md"
                />
              </div>
            </motion.div>
          </div>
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

      {/* 2. BAR PENCARIAN & FILTER SUB */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="space-y-4 rounded-[28px] border-[3px] border-[#0c4a6e] bg-white p-5 shadow-[6px_6px_0px_#0c4a6e] sm:p-6">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-blue" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kecamatan, nama cabang, ranting, atau nama pengurus..."
              aria-label="Cari kecamatan, ranting, atau nama pengurus"
              className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-3 pr-10 pl-11 text-sm font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-brand-blue focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-slate-200 p-1 text-slate-600 hover:bg-slate-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode("cabang")}
                className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-xs font-black transition-all ${
                  viewMode === "cabang"
                    ? "border-[#0c4a6e] bg-[#0284c7] text-white shadow-[3px_3px_0px_#0c4a6e]"
                    : "border-sky-100 bg-brand-ice text-[#0c4a6e] hover:border-brand-sky"
                }`}
              >
                Per cabang
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode("ranting")}
                className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-xs font-black transition-all ${
                  viewMode === "ranting"
                    ? "border-[#0c4a6e] bg-[#0284c7] text-white shadow-[3px_3px_0px_#0c4a6e]"
                    : "border-sky-100 bg-brand-ice text-[#0c4a6e] hover:border-brand-sky"
                }`}
              >
                Semua ranting
              </motion.button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {SUB_TABS.map((sub) => {
                const active = subFilter === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubFilter(sub)}
                    className={`cursor-pointer rounded-full border px-3.5 py-1 text-[11px] font-extrabold transition-colors ${
                      active
                        ? "border-[#0c4a6e] bg-brand-mint text-[#0c4a6e]"
                        : "border-sky-100 bg-white text-slate-600 hover:bg-brand-ice"
                    }`}
                  >
                    {sub === "ALL" ? "Semua Sub" : sub}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "ALL", label: "Semua jenis" },
                  { id: "Sekolah", label: "Ranting sekolah" },
                  { id: "Desa", label: "Ranting desa" },
                ] as { id: RantingTypeFilter; label: string }[]
              ).map((tab) => {
                const active = typeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTypeFilter(tab.id)}
                    className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-xs font-black transition-all ${
                      active
                        ? "border-[#0c4a6e] bg-[#0c4a6e] text-brand-mint"
                        : "border-sky-100 bg-brand-ice/60 text-[#0c4a6e] hover:border-brand-sky"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              {viewMode === "cabang" && (
                <div className="ml-1 flex items-center gap-2 border-l-2 border-slate-200 pl-3">
                  <button
                    type="button"
                    onClick={handleExpandAll}
                    className="cursor-pointer rounded-full border border-sky-200 bg-white px-3 py-1.5 text-xs font-extrabold text-[#0c4a6e] hover:bg-brand-ice"
                  >
                    Buka semua
                  </button>
                  <button
                    type="button"
                    onClick={handleCollapseAll}
                    className="cursor-pointer rounded-full border border-sky-200 bg-white px-3 py-1.5 text-xs font-extrabold text-[#0c4a6e] hover:bg-brand-ice"
                  >
                    Tutup semua
                  </button>
                </div>
              )}
            </div>

            <span className="rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e]">
              {filteredCabangEntries.length} cabang, {flatFilteredRantings.length}{" "}
              ranting
            </span>
          </div>
        </div>
      </section>

      {/* 3. DAFTAR ACCORDION PC / GRID RANTING */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        {filteredCabangEntries.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-8 text-center shadow-[6px_6px_0px_#0c4a6e]">
            <p className="text-lg font-black text-[#0c4a6e]">
              Data cabang atau ranting tidak ditemukan
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              Coba hapus kata kunci pencarian atau pilih semua jenis &amp; sub.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setTypeFilter("ALL");
                setSubFilter("ALL");
              }}
              className="mt-5 cursor-pointer rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
            >
              Reset Filter
            </button>
          </div>
        ) : viewMode === "cabang" ? (
          <div className="space-y-5">
            {filteredCabangEntries.map(({ cabang, visibleRantings }) => (
              <CabangAccordionCard
                key={cabang.id}
                cabang={cabang}
                visibleRantings={visibleRantings}
                isExpanded={expandedIds.includes(cabang.id)}
                onToggle={() => toggleCabang(cabang.id)}
                onSelectRanting={(ranting, parentCabang) =>
                  setSelectedRanting({ ranting, parentCabang })
                }
                onSelectOfficer={(officer, parentCabang) =>
                  setSelectedOfficer({
                    officer,
                    organizationName: parentCabang.name,
                    levelLabel: "Pimpinan Cabang",
                    period: parentCabang.skPeriod,
                  })
                }
                onPreviewSk={(pc) => setPreviewSkCabang(pc)}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {flatFilteredRantings.map(({ ranting, parentCabang }) => {
              const isSchool = ranting.baseType === "Sekolah";
              const ketuaRanting =
                ranting.pengurusUmum.find((o) => o.role === "Ketua")?.name ||
                "Ketua Ranting";

              return (
                <motion.article
                  key={ranting.id}
                  whileHover={{ y: -5, scale: 1.015 }}
                  transition={SPRING}
                  onClick={() => setSelectedRanting({ ranting, parentCabang })}
                  className="group flex cursor-pointer flex-col justify-between rounded-[26px] border-[3px] border-[#0c4a6e] bg-white p-5 shadow-[5px_5px_0px_#0c4a6e]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border border-[#0c4a6e]/25 px-2.5 py-0.5 text-[10px] font-black ${
                          isSchool
                            ? "bg-[#0284c7] text-white"
                            : "bg-brand-mint text-[#0c4a6e]"
                        }`}
                      >
                        {isSchool ? (
                          <School className="h-3 w-3" />
                        ) : (
                          <Home className="h-3 w-3" />
                        )}
                        <span>{ranting.baseType}</span>
                      </span>
                      <span className="truncate text-[11px] font-extrabold text-brand-blue">
                        {parentCabang.name}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-black leading-snug text-[#0c4a6e] group-hover:text-brand-blue">
                      {ranting.name}
                    </h3>
                    <p className="mt-1.5 text-xs font-bold text-slate-600">
                      Ketua: {ketuaRanting}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-sky-100 pt-3.5 text-xs font-black text-[#0c4a6e]">
                    <span>Pengurus Umum</span>
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-1 text-[11px] shadow-[2px_2px_0px_#0c4a6e]">
                      <span>Lihat detail</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* MODAL DETAIL PENGURUS UMUM RANTING (PR) */}
      <RantingDetailModal
        selected={selectedRanting}
        onClose={() => setSelectedRanting(null)}
        onSelectOfficer={(officer, ranting) =>
          setSelectedOfficer({
            officer,
            organizationName: ranting.name,
            levelLabel: "Pimpinan Ranting",
            period: ranting.period,
          })
        }
      />

      {/* POP-UP PROFIL & FOTO BESAR PENGURUS */}
      <OfficerPreviewModal
        selected={selectedOfficer}
        onClose={() => setSelectedOfficer(null)}
      />

      {/* MODAL LIHAT SK KEPENGURUSAN (VIEW-ONLY TANPA TOMBOL UNDUH) */}
      <AnimatePresence>
        {previewSkCabang && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewSkCabang(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={SPRING}
              onClick={(e) => e.stopPropagation()}
              className={`overflow-hidden rounded-[28px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e] ${
                previewSkCabang.skFileUrl
                  ? "w-full max-w-3xl"
                  : "w-full max-w-md"
              }`}
            >
              <div className="flex items-start justify-between gap-3 bg-[#0369a1] p-5 text-white">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-brand-mint">
                    Dokumen Legalitas Cabang (Hanya Lihat)
                  </span>
                  <h3 className="mt-1 text-lg font-black">
                    SK {previewSkCabang.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewSkCabang(null)}
                  aria-label="Tutup pratinjau SK"
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 text-white hover:bg-white/30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-4 p-6">
                <div className="flex items-start gap-3 rounded-2xl border-2 border-sky-100 bg-brand-ice p-4">
                  <FileText className="mt-0.5 h-6 w-6 shrink-0 text-brand-blue" />
                  <div>
                    <p className="text-sm font-black text-[#0c4a6e]">
                      {previewSkCabang.skNumber}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-slate-600">
                      Masa Bakti: {previewSkCabang.skPeriod}
                    </p>
                  </div>
                </div>

                {previewSkCabang.skFileUrl ? (
                  <iframe
                    src={`${previewSkCabang.skFileUrl}#toolbar=0&navpanes=0`}
                    title={`Pratinjau SK ${previewSkCabang.name}`}
                    className="h-[62vh] w-full rounded-2xl border-2 border-[#0c4a6e] bg-slate-100"
                  />
                ) : (
                  <p className="text-xs font-semibold leading-relaxed text-slate-600">
                    File PDF Surat Keputusan (SK) belum diunggah. Admin Daerah dapat mengunggah dokumen PDF melalui menu Data PC &amp; PR di Dashboard Admin.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}