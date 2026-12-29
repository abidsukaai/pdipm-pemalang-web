"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Calendar,
  Users,
  Compass,
  X,
  BookOpen,
  HeartHandshake,
  Sprout,
} from "lucide-react";
import { SITE_CONFIG } from "@/shared/config/site";
import {
  CHAIRMAN_GREETING,
  GreetingPillar,
  HOME_STATS,
  HomeStatItem,
} from "@/features/home/data/home-mock";
import {
  AsteriskOrnament,
  BidangMarquee,
} from "@/shared/components/ui/MotionOrnaments";

export interface LiveChairmanOverride {
  name?: string;
  photoPath?: string;
  roleBadge?: string;
  periodBadge?: string;
  hashtag?: string;
  stickerTop?: string;
  introText?: string;
  quoteText?: string;
  pillars?: GreetingPillar[];
}

interface HeroAndGreetingProps {
  period?: string;
  tagline?: string;
  initialStats?: HomeStatItem[];
  initialChairman?: LiveChairmanOverride;
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 24,
};

const DEFAULT_QUOTE_TEXT =
  "Pelajar Harmoni hadir untuk membangun generasi yang ==unggul dalam ilmu==, ==harmonis dalam gerak==, dan ==berani berkarya untuk Pemalang==. Semangat itu yang kami bawa dalam kepemimpinan periode 2026–2028.";

function renderHighlightedQuote(rawQuote: string) {
  const parts = rawQuote.split(/(==[^=]+==)/g);
  let highlightIndex = 0;

  return parts.map((part, idx) => {
    if (part.startsWith("==") && part.endsWith("==") && part.length > 4) {
      const content = part.slice(2, -2);
      const isSky = highlightIndex % 2 === 1;
      highlightIndex += 1;

      return (
        <span
          key={idx}
          className={`inline-block rounded-md px-2 py-0.5 font-black text-[#0c4a6e] sm:rounded-lg sm:px-2.5 ${
            isSky ? "bg-brand-sky" : "bg-brand-mint"
          }`}
        >
          {content}
        </span>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

export function HeroAndGreeting({
  period = SITE_CONFIG.period,
  tagline = "#PelajarHarmoni",
  initialStats = HOME_STATS,
  initialChairman,
}: HeroAndGreetingProps) {
  const chairman = {
    ...CHAIRMAN_GREETING,
    name: initialChairman?.name || CHAIRMAN_GREETING.name,
    photoPath: initialChairman?.photoPath || CHAIRMAN_GREETING.photoPath,
    roleBadge: initialChairman?.roleBadge || CHAIRMAN_GREETING.roleBadge,
    periodBadge: initialChairman?.periodBadge || CHAIRMAN_GREETING.periodBadge,
    hashtag: initialChairman?.hashtag || CHAIRMAN_GREETING.hashtag,
    stickerTop: initialChairman?.stickerTop || CHAIRMAN_GREETING.stickerTop,
    introText: initialChairman?.introText || CHAIRMAN_GREETING.introText,
    quoteText: initialChairman?.quoteText || DEFAULT_QUOTE_TEXT,
    pillars:
      initialChairman?.pillars && initialChairman.pillars.length > 0
        ? initialChairman.pillars
        : CHAIRMAN_GREETING.pillars,
  };

  const [activeStat, setActiveStat] = useState<HomeStatItem | null>(null);
  const [activePillar, setActivePillar] = useState<GreetingPillar | null>(null);
  const [ketumImgError, setKetumImgError] = useState(false);

  useEffect(() => {
    setKetumImgError(false);
  }, [chairman.photoPath]);

  const canUseNextImage = Boolean(
    chairman.photoPath &&
      (chairman.photoPath.startsWith("/") ||
        chairman.photoPath.includes(".supabase.co"))
  );

  const renderPillarIcon = (id: string, idx: number) => {
    if (id === "ilmu" || (id !== "gerak" && id !== "karya" && idx % 3 === 0)) {
      return <BookOpen className="h-4 w-4 text-brand-blue" />;
    }
    if (id === "gerak" || (id !== "karya" && idx % 3 === 1)) {
      return <HeartHandshake className="h-4 w-4 text-brand-blue-deep" />;
    }
    return <Sprout className="h-4 w-4 text-emerald-700" />;
  };

  const getPillarCardStyle = (
    variant: GreetingPillar["variant"] | string,
    idx: number
  ) => {
    const resolved =
      variant === "light" || variant === "blue" || variant === "mint"
        ? variant
        : idx % 3 === 0
        ? "light"
        : idx % 3 === 1
        ? "blue"
        : "mint";

    if (resolved === "light") {
      return "bg-white text-brand-navy border-2 border-[#0c4a6e] shadow-[0_3px_0px_#0c4a6e] sm:shadow-[0_4px_0px_#0c4a6e]";
    }
    if (resolved === "blue") {
      return "bg-[#0284c7] text-white border-2 border-[#0c4a6e] shadow-[0_3px_0px_#0c4a6e] sm:shadow-[0_4px_0px_#0c4a6e]";
    }
    return "bg-brand-mint text-[#0c4a6e] border-2 border-[#0c4a6e] shadow-[0_3px_0px_#0c4a6e] sm:shadow-[0_4px_0px_#0c4a6e]";
  };

  return (
    <>
      {/* =========================================================
          1. HERO SECTION + LAPTOP KARTUN 2D ANTI-GEPENG + ASTERISK BERPUTAR
         ========================================================= */}
      <section className="relative -mt-20 overflow-hidden bg-gradient-to-br from-[#0369a1] via-[#0284c7] to-[#38bdf8] pt-24 text-white sm:pt-28">
        {/* Glow Latar Belakang + Pola Grid Halus */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="animate-footer-glow-primary absolute -top-24 -left-24 h-[22rem] w-[22rem] rounded-full bg-brand-mint/35 blur-[90px] sm:h-[30rem] sm:w-[30rem] sm:blur-[110px]" />
          <div className="animate-footer-glow-secondary absolute -bottom-24 right-0 h-[20rem] w-[20rem] rounded-full bg-sky-200/35 blur-[90px] sm:h-[28rem] sm:w-[28rem] sm:blur-[110px]" />
          <div
            className="absolute inset-0 opacity-12"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        {/* Elemen Bintang 8 Sisi Samar Besar di Pojok Kiri Atas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-14 -left-12 opacity-20"
        >
          <AsteriskOrnament
            className="h-28 w-28 sm:h-36 sm:w-36"
            variant="white"
            speed="slow"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-5 pb-12 sm:px-6 sm:pt-12 sm:pb-24 lg:px-8 lg:pt-14 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Kolom Kiri: Headline & Tombol Aksi */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="space-y-4 sm:space-y-6 lg:col-span-6"
            >
              <div className="inline-flex flex-wrap items-center gap-2 sm:gap-2.5">
                <motion.span
                  whileHover={{ y: -2, scale: 1.05 }}
                  transition={SPRING}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-1 text-[11px] font-black tracking-wide text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs"
                >
                  <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  <span>{tagline}</span>
                </motion.span>
                <span className="rounded-full border-2 border-white/50 bg-[#082f49]/45 px-3 py-1 text-[11px] font-extrabold text-white backdrop-blur-md sm:px-3.5 sm:py-1.5 sm:text-xs">
                  {period}
                </span>
              </div>

              <h1 className="text-3xl font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.5rem]">
                Pimpinan Daerah{" "}
                <span className="bg-gradient-to-r from-white via-sky-100 to-brand-mint bg-clip-text text-transparent">
                  IPM Pemalang
                </span>
              </h1>

              <p className="max-w-xl text-sm font-semibold leading-relaxed text-sky-50 sm:text-lg">
                Rumah besar gerakan pelajar Islam berkemajuan di Kabupaten Pemalang. Menghubungkan gagasan, perkaderan, literasi, dan karya nyata dari daerah hingga ranting.
              </p>

              {/* 2 Tombol Sejajar di HP, Fleksibel di Desktop */}
              <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5 sm:pt-2">
                <motion.div
                  whileHover={{ y: -3, scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING}
                  className="w-full sm:w-auto"
                >
                  <Link
                    href="/profil/struktur"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-white px-3 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-colors hover:bg-brand-ice sm:w-auto sm:gap-2 sm:px-6 sm:py-3.5 sm:text-sm sm:shadow-[4px_4px_0px_#0c4a6e]"
                  >
                    <Users className="h-3.5 w-3.5 shrink-0 text-brand-blue sm:h-4 sm:w-4" />
                    <span className="truncate sm:hidden">Struktur</span>
                    <span className="hidden sm:inline">
                      Lihat Struktur Pimpinan
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  </Link>
                </motion.div>

                <motion.div
                  whileHover={{ y: -3, scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING}
                  className="w-full sm:w-auto"
                >
                  <Link
                    href="/kegiatan"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-colors hover:brightness-105 sm:w-auto sm:gap-2 sm:px-6 sm:py-3.5 sm:text-sm sm:shadow-[4px_4px_0px_#0c4a6e]"
                  >
                    <Calendar className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                    <span className="truncate">Agenda Kegiatan</span>
                  </Link>
                </motion.div>
              </div>
            </motion.div>

            {/* Kolom Kanan: LAPTOP KARTUN 2D MELAYANG */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: "easeOut" }}
              className="lg:col-span-6"
            >
              <div className="relative mx-auto w-full max-w-[440px] py-4 sm:max-w-[540px] sm:py-8">
                {/* Elemen Bintang 8 Sisi Gradien Berputar (Kiri Atas Laptop) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 left-0 z-10 sm:-top-3 sm:-left-6"
                >
                  <AsteriskOrnament
                    className="h-14 w-14 drop-shadow-[0_6px_14px_rgba(12,74,110,0.35)] sm:h-24 sm:w-24"
                    variant="gradient"
                  />
                </div>

                {/* Elemen Bintang 8 Sisi Biru Solid Berputar Berlawanan (Kanan Bawah) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-4 z-10 sm:-right-5 sm:bottom-4"
                >
                  <AsteriskOrnament
                    className="h-12 w-12 drop-shadow-[0_6px_14px_rgba(12,74,110,0.35)] sm:h-18 sm:w-18"
                    variant="solid-blue"
                    reverse
                  />
                </div>

                {/* Stiker Melayang Atas Kanan */}
                <motion.div
                  animate={{ y: [0, -6, 0], rotate: [4, 7, 4] }}
                  transition={{
                    duration: 3.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute top-0 right-1 z-30 rounded-2xl border-[2.5px] border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[9px] font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:right-4 sm:border-[3px] sm:px-3.5 sm:py-1.5 sm:text-xs"
                >
                  AKTIF BERGERAK
                </motion.div>

                {/* Stiker Melayang Kiri Bawah */}
                <motion.div
                  animate={{ y: [0, 5, 0], rotate: [-4, -1, -4] }}
                  transition={{
                    duration: 4.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.5,
                  }}
                  className="absolute bottom-1 left-1 z-30 rounded-full border-[2.5px] border-[#0c4a6e] bg-white px-2.5 py-0.5 text-[9px] font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:bottom-2 sm:left-3 sm:border-[3px] sm:px-3.5 sm:py-1 sm:text-[11px]"
                >
                  {tagline}
                </motion.div>

                {/* === LAPTOP KARTUN 2D MELAYANG === */}
                <motion.div
                  animate={{
                    y: [0, -8, 0],
                    rotate: [-0.8, 0.8, -0.8],
                  }}
                  transition={{
                    duration: 5.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  whileHover={{ scale: 1.015 }}
                  className="relative z-20 mx-auto w-full"
                >
                  {/* Layar Laptop */}
                  <div className="relative mx-auto w-[94%] rounded-t-[20px] border-[3px] border-[#0c4a6e] bg-[#e0f2fe] p-2 pb-2.5 shadow-[6px_6px_0px_#0c4a6e] sm:w-[90%] sm:rounded-t-[26px] sm:border-[4px] sm:p-3.5 sm:shadow-[10px_10px_0px_#0c4a6e]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1.5 left-5 h-1.5 w-14 rounded-full bg-white/80 sm:w-20"
                    />

                    {/* Bar Atas Layar */}
                    <div className="mb-1.5 flex items-center justify-between px-1 sm:mb-2">
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        <span className="h-2 w-2 rounded-full border-[1.5px] border-[#0c4a6e] bg-rose-400 sm:h-3 sm:w-3 sm:border-2" />
                        <span className="h-2 w-2 rounded-full border-[1.5px] border-[#0c4a6e] bg-amber-300 sm:h-3 sm:w-3 sm:border-2" />
                        <span className="h-2 w-2 rounded-full border-[1.5px] border-[#0c4a6e] bg-brand-mint sm:h-3 sm:w-3 sm:border-2" />
                      </div>
                      <div className="rounded-full border-2 border-[#0c4a6e] bg-white px-2.5 py-0.5 text-[9px] font-black text-[#0c4a6e] sm:px-3 sm:text-[10px]">
                        ipmpemalang.web.id
                      </div>
                      <span className="h-2 w-2 rounded-full border-2 border-[#0c4a6e] bg-brand-sky sm:h-2.5 sm:w-2.5" />
                    </div>

                    {/* Display Layar */}
                    <div className="rounded-xl border-[2.5px] border-[#0c4a6e] bg-gradient-to-br from-[#0284c7] via-[#0ea5e9] to-[#38bdf8] p-3 sm:rounded-2xl sm:border-[3px] sm:p-5">
                      <div className="flex items-center justify-between gap-2 border-b-2 border-white/30 pb-2.5 sm:gap-2.5 sm:pb-3">
                        <div className="min-w-0">
                          <p className="inline-block rounded-full bg-[#082f49]/75 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-brand-mint sm:text-[11px]">
                            Ekosistem Gerakan
                          </p>
                          <h2 className="mt-1 truncate text-sm font-black text-white sm:text-lg">
                            Jejaring IPM Pemalang
                          </h2>
                        </div>
                        <motion.div
                          animate={{ rotate: [0, 12, -12, 0] }}
                          transition={{
                            duration: 6,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#0c4a6e] bg-brand-mint text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] sm:h-10 sm:w-10 sm:shadow-[3px_3px_0px_#0c4a6e]"
                        >
                          <Compass className="h-4 w-4 sm:h-5 sm:w-5" />
                        </motion.div>
                      </div>

                      {/* 3 Kartu Angka Statistik Live */}
                      <div className="mt-3 grid grid-cols-3 gap-1.5 sm:mt-4 sm:gap-2.5">
                        {initialStats.map((stat) => {
                          const selected = activeStat?.label === stat.label;
                          return (
                            <motion.button
                              key={stat.label}
                              type="button"
                              onClick={() =>
                                setActiveStat(selected ? null : stat)
                              }
                              whileHover={{ y: -3, scale: 1.04 }}
                              whileTap={{ scale: 0.93 }}
                              transition={SPRING}
                              className={`flex min-h-[66px] cursor-pointer flex-col justify-between rounded-xl border-2 border-[#0c4a6e] p-2 text-left transition-colors sm:min-h-[86px] sm:rounded-2xl sm:p-3 ${
                                selected
                                  ? "bg-brand-mint text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] sm:shadow-[3px_3px_0px_#0c4a6e]"
                                  : "bg-white text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] hover:bg-brand-ice sm:shadow-[3px_3px_0px_#0c4a6e]"
                              }`}
                            >
                              <p className="text-base font-black leading-none text-[#0369a1] sm:text-2xl">
                                {stat.value}
                              </p>
                              <p className="mt-1 text-[9.5px] font-extrabold leading-tight text-[#0c4a6e] sm:mt-1.5 sm:text-[11px]">
                                {stat.label}
                              </p>
                            </motion.button>
                          );
                        })}
                      </div>

                      {/* Pop-Up Rincian Statistik */}
                      <AnimatePresence mode="wait" initial={false}>
                        {activeStat ? (
                          <motion.div
                            key={activeStat.label}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.16, ease: "easeOut" }}
                            className="mt-2.5 rounded-xl border-2 border-[#0c4a6e] bg-[#0c4a6e] p-2.5 text-[11px] font-bold leading-relaxed text-white shadow-[3px_3px_0px_#4ade80] sm:mt-3.5 sm:rounded-2xl sm:p-3.5 sm:text-xs"
                          >
                            <div className="mb-1 flex items-center justify-between gap-2">
                              <span className="font-black text-brand-mint">
                                {activeStat.value} {activeStat.label}
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveStat(null)}
                                aria-label="Tutup rincian"
                                className="rounded-full p-0.5 text-white/80 hover:bg-white/15 hover:text-white"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p>{activeStat.detail}</p>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="hint"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="mt-2.5 rounded-xl border-2 border-white/35 bg-[#082f49]/55 px-2.5 py-1.5 text-[10px] font-extrabold leading-snug text-white sm:mt-3.5 sm:rounded-2xl sm:px-3.5 sm:py-2.5 sm:text-[11px]"
                          >
                            Ketuk angka di atas untuk melihat rincian jejaring PD IPM Pemalang.
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Bodi Keyboard Kartun 2D */}
                  <div className="relative mx-auto -mt-1 w-full">
                    <svg
                      viewBox="0 0 540 58"
                      preserveAspectRatio="xMidYMid meet"
                      fill="none"
                      aria-hidden="true"
                      className="block h-auto w-full drop-shadow-[5px_5px_0px_#0c4a6e] sm:drop-shadow-[8px_8px_0px_#0c4a6e]"
                    >
                      <path
                        d="M22 3H518L534 38C536 42 533.5 46 529.5 46H10.5C6.5 46 4 42 6 38L22 3Z"
                        fill="#bae6fd"
                        stroke="#0c4a6e"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />
                      <rect
                        x="62"
                        y="12"
                        width="416"
                        height="7"
                        rx="3.5"
                        fill="#ffffff"
                        stroke="#0c4a6e"
                        strokeWidth="2.5"
                      />
                      <rect
                        x="80"
                        y="24"
                        width="380"
                        height="6"
                        rx="3"
                        fill="#e0f2fe"
                        stroke="#0c4a6e"
                        strokeWidth="2.5"
                      />
                      <rect
                        x="222"
                        y="34"
                        width="96"
                        height="6.5"
                        rx="3"
                        fill="#4ade80"
                        stroke="#0c4a6e"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M12 46H528V51C528 53.2 526.2 55 524 55H16C13.8 55 12 53.2 12 51V46Z"
                        fill="#38bdf8"
                        stroke="#0c4a6e"
                        strokeWidth="4"
                      />
                    </svg>
                  </div>
                </motion.div>

                {/* Bayangan Elips Dinamis */}
                <motion.div
                  aria-hidden="true"
                  animate={{
                    scaleX: [1, 0.88, 1],
                    opacity: [0.35, 0.2, 0.35],
                  }}
                  transition={{
                    duration: 5.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="mx-auto mt-3 h-2.5 w-[74%] rounded-full bg-[#082f49] blur-md sm:mt-5 sm:h-3.5 sm:w-[76%]"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PEMBATAS KINETIK: PITA BERJALAN 8 BIDANG PD IPM PEMALANG
         ========================================================= */}
      <BidangMarquee />

      {/* =========================================================
          2. SAMBUTAN KETUA UMUM — LIVE DARI STRUKTUR & PROFIL ADMIN
         ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <motion.div
          initial={{ opacity: 0.01, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-14"
        >
          {/* KOLOM KIRI: KARTU POSTER KETUA UMUM */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative w-full max-w-[260px] sm:max-w-[340px] lg:max-w-[360px]">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[26px] border-[3px] border-[#0c4a6e] bg-gradient-to-br from-brand-mint to-brand-sky sm:translate-x-3 sm:translate-y-3 sm:rounded-[30px]"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -left-6 z-10 sm:-top-9 sm:-left-8"
              >
                <AsteriskOrnament
                  className="h-14 w-14 sm:h-20 sm:w-20"
                  variant="gradient"
                  speed="slow"
                />
              </div>

              <motion.div
                whileHover={{ rotate: -2, scale: 1.07 }}
                transition={SPRING}
                className="absolute -top-3 -left-2 z-30 -rotate-6 rounded-xl border-[2.5px] border-[#0c4a6e] bg-brand-mint px-3 py-1 text-[10px] font-black tracking-wider text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:-top-3.5 sm:-left-3 sm:border-[3px] sm:px-4 sm:py-1.5 sm:text-xs sm:shadow-[4px_4px_0px_#0c4a6e]"
              >
                {chairman.stickerTop}
              </motion.div>

              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                whileHover={{ scale: 1.08 }}
                className="absolute top-[38%] -right-2 z-30 rounded-full border-[2.5px] border-[#0c4a6e] bg-white px-2.5 py-1 text-[10px] font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:-right-3 sm:border-[3px] sm:px-3.5 sm:py-1.5 sm:text-xs sm:shadow-[4px_4px_0px_#0c4a6e]"
              >
                {chairman.hashtag}
              </motion.div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-3 -bottom-3 z-30 sm:-right-5 sm:-bottom-5"
              >
                <AsteriskOrnament
                  className="h-11 w-11 drop-shadow-[0_4px_10px_rgba(12,74,110,0.3)] sm:h-14 sm:w-14"
                  variant="solid-blue"
                  reverse
                />
              </div>

              <div className="relative z-20 overflow-hidden rounded-[26px] border-[4px] border-white bg-gradient-to-b from-[#0c4a6e] via-[#0369a1] to-[#0284c7] shadow-xl ring-2 ring-[#0c4a6e]/15 sm:rounded-[30px] sm:border-[5px]">
                <div className="relative flex aspect-[4/5] w-full items-end justify-center overflow-hidden">
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
                    viewBox="0 0 360 450"
                    fill="none"
                  >
                    <path
                      d="M220 -10 L370 140 M260 -10 L370 100 M310 -10 L210 150 M355 20 L195 110"
                      stroke="#bae6fd"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M-10 240 L45 145 L105 215 L155 155"
                      stroke="#4ade80"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M295 210 L304 232 L328 234 L309 249 L315 272 L295 259 L275 272 L281 249 L262 234 L286 232 Z"
                      stroke="#e0f2fe"
                      strokeWidth="1.8"
                    />
                    <circle
                      cx="52"
                      cy="308"
                      r="14"
                      stroke="#4ade80"
                      strokeWidth="2"
                    />
                    <circle
                      cx="88"
                      cy="316"
                      r="10"
                      stroke="#bae6fd"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M22 365 C28 335 78 335 84 365"
                      stroke="#4ade80"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Foto Ketua Umum (Live dari Admin Struktur, otomatis WebP/AVIF via next/image) */}
                  {chairman.photoPath && !ketumImgError ? (
                    canUseNextImage ? (
                      <div className="relative z-10 h-[92%] w-full">
                        <Image
                          src={chairman.photoPath}
                          alt={chairman.name}
                          fill
                          priority
                          sizes="(max-width: 640px) 260px, 360px"
                          onError={() => setKetumImgError(true)}
                          className="object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.35)]"
                        />
                      </div>
                    ) : (
                      <img
                        src={chairman.photoPath}
                        alt={chairman.name}
                        width={450}
                        height={560}
                        decoding="async"
                        onError={() => setKetumImgError(true)}
                        className="relative z-10 h-[92%] w-full object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.35)]"
                      />
                    )
                  ) : (
                    <div className="relative z-10 flex h-full w-full flex-col items-center justify-center pb-16 text-center text-white sm:pb-20">
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/50 bg-white/15 backdrop-blur-md sm:h-24 sm:w-24">
                        <Users className="h-8 w-8 text-white sm:h-10 sm:w-10" />
                      </div>
                      <p className="mt-3 text-xs font-bold text-sky-100">
                        Siap dipasang foto PNG transparan
                      </p>
                      <p className="mt-0.5 px-3 text-[10px] font-semibold text-brand-mint sm:text-[11px]">
                        Unggah melalui Dashboard Admin → Struktur PDIPM
                      </p>
                    </div>
                  )}

                  {/* Papan Nama Bawah */}
                  <div className="absolute inset-x-2.5 bottom-2.5 z-20 rounded-xl border border-white/40 bg-[#082f49]/85 px-3 py-2 text-center text-white backdrop-blur-md sm:inset-x-3.5 sm:bottom-3.5 sm:rounded-2xl sm:px-4 sm:py-3">
                    <p className="text-sm font-black uppercase leading-tight tracking-tight sm:text-lg">
                      {chairman.name}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 sm:mt-2 sm:gap-2">
                      <span className="rounded-full bg-brand-mint px-2.5 py-0.5 text-[10px] font-extrabold text-[#0c4a6e] sm:px-3 sm:text-[11px]">
                        {chairman.roleBadge}
                      </span>
                      <span className="rounded-full border border-white/30 bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-white sm:px-3 sm:text-[11px]">
                        {chairman.periodBadge}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: TEKS PENGANTAR + BLOK KUTIPAN STABILO + 3 PILAR (LIVE CMS) */}
          <div className="space-y-4 sm:space-y-6 lg:col-span-7">
            <p className="text-sm font-bold leading-relaxed text-slate-700 sm:text-lg">
              {chairman.introText}
            </p>

            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl border-2 border-[#0c4a6e] bg-brand-mint sm:translate-x-2 sm:translate-y-2 sm:rounded-3xl"
              />
              <div className="relative rounded-2xl border-2 border-[#0c4a6e] bg-[#0369a1] p-4 text-white shadow-lg sm:rounded-3xl sm:p-8">
                <div
                  aria-hidden="true"
                  className="mb-1 select-none text-4xl font-black leading-none text-brand-mint sm:mb-2 sm:text-5xl"
                >
                  “
                </div>

                <p className="text-base font-extrabold leading-[1.65] tracking-tight sm:text-xl sm:leading-[1.7]">
                  {renderHighlightedQuote(chairman.quoteText)}
                </p>
              </div>
            </div>

            {/* 3 Pilar Sejajar di HP & Desktop + Kotak Detail Stabil (Anti-Loncat) */}
            <div>
              <div className="grid grid-cols-3 gap-2 pt-1 sm:gap-3.5">
                {chairman.pillars.map((pillar, idx) => {
                  const isSelected = activePillar?.id === pillar.id;
                  const cardStyle = getPillarCardStyle(pillar.variant, idx);

                  return (
                    <motion.button
                      key={pillar.id || `pillar-${idx}`}
                      type="button"
                      aria-expanded={isSelected}
                      onClick={() =>
                        setActivePillar(isSelected ? null : pillar)
                      }
                      whileHover={{ y: -3, scale: 1.02 }}
                      whileTap={{ scale: 0.96, y: 0 }}
                      transition={SPRING}
                      className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl px-2 py-2.5 text-center transition-all sm:flex-row sm:gap-3 sm:rounded-2xl sm:px-4 sm:py-3.5 sm:text-left ${cardStyle} ${
                        isSelected
                          ? "ring-2 ring-[#0c4a6e] ring-offset-2"
                          : ""
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#0c4a6e]/20 bg-white shadow-xs sm:h-9 sm:w-9">
                        {renderPillarIcon(pillar.id, idx)}
                      </span>
                      <span className="text-[11px] font-extrabold leading-tight sm:text-sm">
                        {pillar.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence initial={false}>
                {activePillar && (
                  <motion.div
                    key="pillar-detail-shell"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3.5 pb-1 pr-1 sm:pt-4">
                      <div className="flex items-start justify-between gap-3 rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-[3px_3px_0px_#0c4a6e] sm:px-4 sm:py-3">
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={activePillar.id || activePillar.label}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.14, ease: "easeOut" }}
                            className="min-w-0 flex-1"
                          >
                            <span className="font-extrabold text-brand-blue-deep">
                              {activePillar.label}:{" "}
                            </span>
                            <span>{activePillar.detail}</span>
                          </motion.div>
                        </AnimatePresence>

                        <button
                          type="button"
                          onClick={() => setActivePillar(null)}
                          aria-label="Tutup rincian pilar"
                          className="shrink-0 cursor-pointer rounded-full p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
