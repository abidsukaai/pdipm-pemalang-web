"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Users,
  X,
  CheckCircle2,
  Award,
  Layers,
  Search,
} from "lucide-react";
import {
  BIDANG_LIST,
  BidangDivisionItem,
  getInitials,
  PIMPINAN_HARIAN,
  PimpinanHarianMember,
} from "@/features/profile/data/structure-mock";
import { StructurePosterCard } from "@/features/profile/components/StructurePosterCard";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

interface StructurePageViewProps {
  initialPimpinanHarian?: typeof PIMPINAN_HARIAN;
  initialBidangList?: BidangDivisionItem[];
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 24,
};

type ActiveModalData =
  | { type: "pimpinan"; data: PimpinanHarianMember }
  | { type: "bidang"; data: BidangDivisionItem };

export function StructurePageView({
  initialPimpinanHarian = PIMPINAN_HARIAN,
  initialBidangList = BIDANG_LIST,
}: StructurePageViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModal, setActiveModal] = useState<ActiveModalData | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredPimpinan = useMemo(() => {
    const allPimpinan = [
      initialPimpinanHarian.ketuaUmum,
      initialPimpinanHarian.sekretarisUmum,
      initialPimpinanHarian.bendahara1,
      initialPimpinanHarian.bendahara2,
    ];
    if (!normalizedQuery) return allPimpinan;

    return allPimpinan.filter((member) => {
      const matchRole = member.roleTitle.toLowerCase().includes(normalizedQuery);
      const matchName = member.name.toLowerCase().includes(normalizedQuery);
      const matchPeople = member.people.some((p) =>
        p.name.toLowerCase().includes(normalizedQuery)
      );
      return matchRole || matchName || matchPeople;
    });
  }, [initialPimpinanHarian, normalizedQuery]);

  const filteredBidang = useMemo(() => {
    if (!normalizedQuery) return initialBidangList;

    return initialBidangList.filter((bidang) => {
      const matchTitle =
        bidang.shortTitle.toLowerCase().includes(normalizedQuery) ||
        bidang.fullName.toLowerCase().includes(normalizedQuery) ||
        bidang.backdropText.toLowerCase().includes(normalizedQuery);
      const matchKetua = bidang.ketuaBidang
        .toLowerCase()
        .includes(normalizedQuery);
      const matchSekretaris = bidang.sekretarisBidang
        .toLowerCase()
        .includes(normalizedQuery);
      const matchAnggota = bidang.anggota.some((a) =>
        a.toLowerCase().includes(normalizedQuery)
      );

      return matchTitle || matchKetua || matchSekretaris || matchAnggota;
    });
  }, [initialBidangList, normalizedQuery]);

  const isSearching = normalizedQuery.length > 0;
  const totalResults = filteredPimpinan.length + filteredBidang.length;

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
                <span>Struktur Pimpinan Daerah</span>
              </span>
              <span className="rounded-full border border-white/40 bg-white/15 px-3.5 py-1 text-xs font-extrabold text-white backdrop-blur-md">
                {initialPimpinanHarian.ketuaUmum.period}
              </span>
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Jajaran Pimpinan{" "}
              <span className="bg-gradient-to-r from-white via-sky-100 to-brand-mint bg-clip-text text-transparent">
                PD IPM Pemalang
              </span>
            </h1>

            <p className="text-sm font-semibold leading-relaxed text-sky-50 sm:text-base">
              Sentuh atau klik tombol{" "}
              <strong className="text-brand-mint">+</strong> pada setiap kartu untuk melihat susunan lengkap personel pengurus dan program kerja.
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

      {/* BAR PENCARIAN */}
      <section className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div className="relative rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-3 shadow-[6px_6px_0px_#0c4a6e] sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-blue" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari bidang (KDI, TI, LH) atau nama pengurus..."
                aria-label="Cari bidang atau nama pengurus"
                className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-2.5 pr-10 pl-11 text-sm font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-brand-blue focus:bg-white focus:outline-none"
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

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-2 text-xs font-black text-[#0c4a6e]">
                <Layers className="h-3.5 w-3.5" />
                <span>
                  {isSearching
                    ? `${totalResults} Ditemukan`
                    : `4 Pimpinan • ${initialBidangList.length} Bidang`}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* STATE KOSONG */}
      {isSearching && totalResults === 0 && (
        <section className="mx-auto max-w-xl px-4 pt-14 text-center">
          <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-8 shadow-[6px_6px_0px_#0c4a6e]">
            <p className="text-lg font-black text-[#0c4a6e]">
              Tidak ditemukan hasil untuk “{searchQuery}”
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              Coba kata kunci lain seperti <strong>Organisasi</strong>,{" "}
              <strong>Perkaderan</strong>, <strong>KDI</strong>, atau{" "}
              <strong>Ketua Umum</strong>.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
            >
              Reset Pencarian
            </button>
          </div>
        </section>
      )}

      {/* =========================================================
          2. BAGAN PIMPINAN HARIAN (HYBRID RESPONSIF MOBILE)
         ========================================================= */}
      {!isSearching && (
        <section
          id="pimpinan-harian"
          className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8"
        >
          <div className="mb-8 text-center sm:mb-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sky-light px-4 py-1 text-xs font-extrabold text-brand-blue-deep">
              <Award className="h-3.5 w-3.5" />
              <span>Pimpinan Harian</span>
            </span>
            <h2 className="mt-2.5 text-2xl font-black tracking-tight text-[#0c4a6e] sm:text-3xl">
              Bagan Utama Pimpinan Daerah
            </h2>
          </div>

          <div className="flex flex-col items-center">
            {/* Level 1: Ketua Umum (1 Kolom Tengah) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="relative flex w-full justify-center"
            >
              <StructurePosterCard
                backdropText={initialPimpinanHarian.ketuaUmum.backdropText}
                bottomLabel={initialPimpinanHarian.ketuaUmum.name}
                subLabel={initialPimpinanHarian.ketuaUmum.roleTitle}
                photoPath={initialPimpinanHarian.ketuaUmum.photoPath}
                accent={initialPimpinanHarian.ketuaUmum.accent}
                ornament="ketum"
                size="hero"
                onOpenDetail={() =>
                  setActiveModal({
                    type: "pimpinan",
                    data: initialPimpinanHarian.ketuaUmum,
                  })
                }
              />
            </motion.div>

            {/* Konektor Vertikal Ketum -> Sekum */}
            <div aria-hidden="true" className="my-1 flex flex-col items-center">
              <div className="h-2.5 w-2.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint sm:h-3 sm:w-3" />
              <div className="h-8 w-2 border-x-2 border-[#0c4a6e] bg-gradient-to-b from-brand-mint via-brand-sky to-brand-blue sm:h-12 sm:w-2.5" />
              <div className="h-2.5 w-2.5 rounded-full border-2 border-[#0c4a6e] bg-brand-sky sm:h-3 sm:w-3" />
            </div>

            {/* Level 2: Sekretaris Umum (1 Kolom Tengah) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="relative flex w-full justify-center"
            >
              <StructurePosterCard
                backdropText={initialPimpinanHarian.sekretarisUmum.backdropText}
                bottomLabel={initialPimpinanHarian.sekretarisUmum.name}
                subLabel={initialPimpinanHarian.sekretarisUmum.roleTitle}
                photoPath={initialPimpinanHarian.sekretarisUmum.photoPath}
                accent={initialPimpinanHarian.sekretarisUmum.accent}
                ornament="sekum"
                size="hero"
                onOpenDetail={() =>
                  setActiveModal({
                    type: "pimpinan",
                    data: initialPimpinanHarian.sekretarisUmum,
                  })
                }
              />
            </motion.div>

            {/* Pipa Konektor Bercabang (Tampil di Mobile maupun Desktop untuk Bendahara 1 & 2) */}
            <div aria-hidden="true" className="w-full max-w-2xl px-2 sm:px-0">
              <svg
                viewBox="0 0 600 72"
                fill="none"
                className="block h-11 w-full sm:h-16 md:h-18"
              >
                <defs>
                  <linearGradient
                    id="branchPipe"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#4ade80" />
                    <stop offset="50%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0284c7" />
                  </linearGradient>
                </defs>
                <path
                  d="M300 4 V24 C300 38 145 26 145 54 V68 M300 24 C300 38 455 26 455 54 V68"
                  stroke="#0c4a6e"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M300 4 V24 C300 38 145 26 145 54 V68 M300 24 C300 38 455 26 455 54 V68"
                  stroke="url(#branchPipe)"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <circle
                  cx="300"
                  cy="6"
                  r="5"
                  fill="#4ade80"
                  stroke="#0c4a6e"
                  strokeWidth="2.5"
                />
                <circle
                  cx="145"
                  cy="66"
                  r="5"
                  fill="#4ade80"
                  stroke="#0c4a6e"
                  strokeWidth="2.5"
                />
                <circle
                  cx="455"
                  cy="66"
                  r="5"
                  fill="#38bdf8"
                  stroke="#0c4a6e"
                  strokeWidth="2.5"
                />
              </svg>
            </div>

            {/* Level 3: Bendahara 1 & Bendahara 2 (Sejajar 2 Kolom di Mobile & Desktop) */}
            <div className="grid w-full max-w-3xl grid-cols-2 justify-items-center gap-3.5 sm:gap-6 md:gap-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45 }}
                className="flex w-full justify-center"
              >
                <StructurePosterCard
                  backdropText={initialPimpinanHarian.bendahara1.backdropText}
                  bottomLabel={initialPimpinanHarian.bendahara1.name}
                  subLabel={initialPimpinanHarian.bendahara1.roleTitle}
                  photoPath={initialPimpinanHarian.bendahara1.photoPath}
                  accent={initialPimpinanHarian.bendahara1.accent}
                  ornament="bendahara"
                  size="default"
                  onOpenDetail={() =>
                    setActiveModal({
                      type: "pimpinan",
                      data: initialPimpinanHarian.bendahara1,
                    })
                  }
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="flex w-full justify-center"
              >
                <StructurePosterCard
                  backdropText={initialPimpinanHarian.bendahara2.backdropText}
                  bottomLabel={initialPimpinanHarian.bendahara2.name}
                  subLabel={initialPimpinanHarian.bendahara2.roleTitle}
                  photoPath={initialPimpinanHarian.bendahara2.photoPath}
                  accent={initialPimpinanHarian.bendahara2.accent}
                  ornament="bendahara"
                  size="default"
                  onOpenDetail={() =>
                    setActiveModal({
                      type: "pimpinan",
                      data: initialPimpinanHarian.bendahara2,
                    })
                  }
                />
              </motion.div>
            </div>

            {/* Konektor Turun ke 8 Bidang */}
            <div aria-hidden="true" className="mt-4 flex flex-col items-center">
              <div className="h-3 w-3 rounded-full border-2 border-[#0c4a6e] bg-brand-sky sm:h-3.5 sm:w-3.5" />
              <div className="h-10 w-2 border-x-2 border-[#0c4a6e] bg-gradient-to-b from-brand-sky via-brand-blue to-brand-mint sm:h-14 sm:w-2.5" />
              <div className="flex items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-1 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]">
                <Layers className="h-3.5 w-3.5" />
                <span>{initialBidangList.length} BIDANG GERAKAN</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HASIL PENCARIAN PIMPINAN HARIAN (2 KOLOM DI MOBILE) */}
      {isSearching && filteredPimpinan.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8">
          <h2 className="mb-6 text-center text-xl font-black text-[#0c4a6e] sm:mb-8 sm:text-2xl">
            Pimpinan Harian ({filteredPimpinan.length})
          </h2>
          <div className="grid grid-cols-2 justify-items-center gap-3.5 sm:gap-6 lg:grid-cols-4 lg:gap-8">
            {filteredPimpinan.map((member) => (
              <StructurePosterCard
                key={member.id}
                backdropText={member.backdropText}
                bottomLabel={member.name}
                subLabel={member.roleTitle}
                photoPath={member.photoPath}
                accent={member.accent}
                ornament={member.ornamentType}
                onOpenDetail={() =>
                  setActiveModal({ type: "pimpinan", data: member })
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* =========================================================
          3. DELAPAN BIDANG (GRID 2 KOLOM DI HP, 4 KOLOM DI DESKTOP)
         ========================================================= */}
      {filteredBidang.length > 0 && (
        <section
          id="delapan-bidang"
          className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8"
        >
          <div className="mb-7 text-center sm:mb-10">
            <h2 className="text-xl font-black tracking-tight text-[#0c4a6e] sm:text-3xl">
              {isSearching
                ? `Bidang Terkait (${filteredBidang.length})`
                : "Bidang-Bidang PD IPM Kabupaten Pemalang"}
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-xs font-semibold text-slate-600 sm:text-sm">
              Urutan resmi mulai dari Bidang Organisasi hingga Bidang Lingkungan Hidup. Klik kartu untuk melihat personel pengurus.
            </p>
          </div>

          <div className="grid grid-cols-2 justify-items-center gap-3.5 sm:gap-6 lg:grid-cols-4 lg:gap-8">
            {filteredBidang.map((bidang, idx) => (
              <motion.div
                key={bidang.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: (idx % 4) * 0.05 }}
                className="flex w-full justify-center"
              >
                <StructurePosterCard
                  backdropText={bidang.backdropText}
                  bottomLabel={bidang.ketuaBidang || bidang.shortTitle}
                  subLabel={bidang.shortTitle}
                  orderBadge={bidang.order}
                  photoPath={bidang.photoPath}
                  accent={bidang.accent}
                  ornament="bidang"
                  onOpenDetail={() =>
                    setActiveModal({ type: "bidang", data: bidang })
                  }
                />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* POP-UP MODAL SPLIT 2-KOLOM */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 22 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={SPRING}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[28px] border-[3px] border-[#0c4a6e] bg-white shadow-[12px_12px_0px_#0c4a6e] sm:rounded-[32px]"
            >
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Tutup modal detail"
                className="sticky top-3 right-3 float-right z-30 m-3 cursor-pointer rounded-full border-2 border-[#0c4a6e] bg-white p-2 text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:scale-110 sm:top-4 sm:right-4 sm:m-4"
              >
                <X className="h-4 w-4 stroke-[2.5]" />
              </button>

              <div className="clear-both grid grid-cols-1 gap-6 p-5 pt-0 sm:gap-8 sm:p-8 sm:pt-2 lg:grid-cols-12">
                <div className="flex flex-col items-center justify-center lg:col-span-5">
                  {activeModal.type === "pimpinan" ? (
                    <StructurePosterCard
                      backdropText={activeModal.data.backdropText}
                      bottomLabel={activeModal.data.name}
                      subLabel={activeModal.data.roleTitle}
                      photoPath={activeModal.data.photoPath}
                      accent={activeModal.data.accent}
                      ornament={activeModal.data.ornamentType}
                      size="modal"
                      interactive3D={false}
                    />
                  ) : (
                    <StructurePosterCard
                      backdropText={activeModal.data.backdropText}
                      bottomLabel={
                        activeModal.data.ketuaBidang ||
                        activeModal.data.shortTitle
                      }
                      subLabel={activeModal.data.shortTitle}
                      orderBadge={activeModal.data.order}
                      photoPath={activeModal.data.photoPath}
                      accent={activeModal.data.accent}
                      ornament="bidang"
                      size="modal"
                      interactive3D={false}
                    />
                  )}
                </div>

                <div className="space-y-5 lg:col-span-7">
                  <div>
                    <span className="inline-block rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e]">
                      {activeModal.type === "pimpinan"
                        ? activeModal.data.roleTitle
                        : `Bidang ${activeModal.data.order}`}
                    </span>
                    <h3 className="mt-2.5 text-xl font-black leading-tight text-[#0c4a6e] sm:text-3xl">
                      {activeModal.type === "pimpinan"
                        ? activeModal.data.name
                        : activeModal.data.fullName}
                    </h3>
                    <p className="mt-1.5 text-xs font-semibold leading-relaxed text-slate-600 sm:text-sm">
                      {activeModal.type === "pimpinan"
                        ? activeModal.data.tagline
                        : activeModal.data.fokusGerakan}
                    </p>
                  </div>

                  <div className="space-y-3 rounded-3xl border-2 border-[#0c4a6e] bg-brand-ice/70 p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                      <Users className="h-4 w-4 text-brand-blue" />
                      <span>Susunan Personel</span>
                    </div>

                    {activeModal.type === "pimpinan" ? (
                      <div className="space-y-2.5">
                        {activeModal.data.people.map((person, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-3.5 rounded-2xl border border-sky-200 bg-white p-3 shadow-xs"
                          >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#0c4a6e] bg-gradient-to-br from-brand-sky to-brand-blue text-xs font-black text-white">
                              {getInitials(person.name)}
                            </div>
                            <div className="min-w-0">
                              <span className="inline-block rounded-md bg-brand-mint px-2 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                                {person.roleBadge}
                              </span>
                              <p className="mt-0.5 truncate text-sm font-extrabold text-[#0c4a6e]">
                                {person.name}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-3.5 rounded-2xl border-2 border-brand-blue/30 bg-white p-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#0c4a6e] bg-[#0369a1] text-xs font-black text-white">
                            {getInitials(activeModal.data.ketuaBidang)}
                          </div>
                          <div className="min-w-0">
                            <span className="inline-block rounded-md bg-[#0369a1] px-2 py-0.5 text-[10px] font-black text-white">
                              KETUA BIDANG
                            </span>
                            <p className="mt-0.5 truncate text-sm font-extrabold text-[#0c4a6e]">
                              {activeModal.data.ketuaBidang}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3.5 rounded-2xl border-2 border-emerald-300 bg-white p-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#0c4a6e] bg-brand-mint text-xs font-black text-[#0c4a6e]">
                            {getInitials(activeModal.data.sekretarisBidang)}
                          </div>
                          <div className="min-w-0">
                            <span className="inline-block rounded-md bg-brand-mint px-2 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                              SEKRETARIS BIDANG
                            </span>
                            <p className="mt-0.5 truncate text-sm font-extrabold text-[#0c4a6e]">
                              {activeModal.data.sekretarisBidang}
                            </p>
                          </div>
                        </div>

                        {activeModal.data.anggota.map((memberName, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-3.5 rounded-2xl border border-sky-100 bg-white p-2.5"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0c4a6e] bg-brand-sky-light text-[11px] font-black text-[#0c4a6e]">
                              {getInitials(memberName)}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] font-extrabold uppercase text-brand-blue">
                                Anggota
                              </span>
                              <p className="truncate text-xs font-extrabold text-slate-800">
                                {memberName}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                      {activeModal.type === "pimpinan"
                        ? "Tugas & Tanggung Jawab"
                        : "Fokus Program Kerja"}
                    </p>
                    <ul className="space-y-2 text-xs font-bold text-slate-700 sm:text-sm">
                      {(activeModal.type === "pimpinan"
                        ? activeModal.data.responsibilities
                        : activeModal.data.programUnggulan
                      ).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
