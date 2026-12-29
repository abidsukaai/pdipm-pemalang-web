"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  BookMarked,
  BookOpen,
  Calendar,
  Clock,
  Feather,
  FileText,
  GraduationCap,
  Library,
  Lock,
  PenLine,
  ScrollText,
  Search,
  Sparkles,
  User,
  X,
} from "lucide-react";
import {
  LIBRARY_CATEGORIES,
  LibraryCategory,
  LibraryItem,
  resolveLibraryContentMode,
} from "@/features/library/data/library-mock";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

interface LibraryPageViewProps {
  initialItems: LibraryItem[];
  initialCategory?: LibraryCategory | null;
}

type CategoryFilter = "ALL" | LibraryCategory;

function getCategoryStyle(category: LibraryCategory) {
  switch (category) {
    case "E-book":
      return {
        badge: "bg-[#0c4a6e] text-brand-mint border-[#0c4a6e]",
        iconBg: "bg-[#0c4a6e] text-brand-mint",
        gradient: "from-[#0c4a6e] via-[#0369a1] to-[#38bdf8]",
        cta: "Baca E-book",
        Icon: BookOpen,
      };
    case "Karya Ilmiah":
      return {
        badge: "bg-indigo-700 text-white border-[#0c4a6e]",
        iconBg: "bg-indigo-700 text-white",
        gradient: "from-[#1e3a8a] via-[#0369a1] to-[#0ea5e9]",
        cta: "Baca Karya Ilmiah",
        Icon: GraduationCap,
      };
    case "Novel":
      return {
        badge: "bg-violet-700 text-white border-[#0c4a6e]",
        iconBg: "bg-violet-700 text-white",
        gradient: "from-[#4c1d95] via-[#0369a1] to-[#38bdf8]",
        cta: "Baca Novel",
        Icon: BookMarked,
      };
    case "Cerpen":
      return {
        badge: "bg-teal-400 text-[#0c4a6e] border-[#0c4a6e]",
        iconBg: "bg-teal-400 text-[#0c4a6e]",
        gradient: "from-[#0f766e] via-[#0284c7] to-[#38bdf8]",
        cta: "Baca Cerpen",
        Icon: Feather,
      };
    case "Puisi":
      return {
        badge: "bg-rose-400 text-[#0c4a6e] border-[#0c4a6e]",
        iconBg: "bg-rose-400 text-[#0c4a6e]",
        gradient: "from-[#9f1239] via-[#0369a1] to-[#38bdf8]",
        cta: "Baca Puisi",
        Icon: ScrollText,
      };
    case "Artikel":
      return {
        badge: "bg-brand-mint text-[#0c4a6e] border-[#0c4a6e]",
        iconBg: "bg-brand-mint text-[#0c4a6e]",
        gradient: "from-[#0369a1] via-[#0284c7] to-[#4ade80]",
        cta: "Baca Artikel",
        Icon: FileText,
      };
    case "Opini":
      return {
        badge: "bg-amber-300 text-[#0c4a6e] border-[#0c4a6e]",
        iconBg: "bg-amber-300 text-[#0c4a6e]",
        gradient: "from-[#0c4a6e] via-[#0284c7] to-[#38bdf8]",
        cta: "Baca Opini",
        Icon: PenLine,
      };
  }
}

export function LibraryPageView({
  initialItems,
  initialCategory = null,
}: LibraryPageViewProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(
    initialCategory ?? "ALL"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const categoriesSectionRef = useRef<HTMLElement>(null);
  const resultsSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setActiveCategory(initialCategory ?? "ALL");
  }, [initialCategory]);

  const scrollToElement = (el: HTMLElement | null) => {
    if (!el) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const handleSelectCategory = (nextCategory: CategoryFilter) => {
    setActiveCategory(nextCategory);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        scrollToElement(resultsSectionRef.current);
      }, 40);
    });
  };

  const countsByCategory = useMemo(() => {
    const map: Record<LibraryCategory, number> = {
      "E-book": 0,
      "Karya Ilmiah": 0,
      Novel: 0,
      Cerpen: 0,
      Puisi: 0,
      Artikel: 0,
      Opini: 0,
    };
    for (const item of initialItems) {
      map[item.category] = (map[item.category] ?? 0) + 1;
    }
    return map;
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialItems.filter((item) => {
      const matchCat =
        activeCategory === "ALL" || item.category === activeCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [initialItems, activeCategory, searchQuery]);

  const activeCategoryInfo = LIBRARY_CATEGORIES.find(
    (c) => c.label === activeCategory
  );

  return (
    <div className="w-full pb-16">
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
            transition={{ duration: 0.45 }}
            className="max-w-3xl space-y-5"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]">
                <Library className="h-3.5 w-3.5" />
                <span>Perpustakaan Digital</span>
              </span>
              <span className="rounded-full border border-white/40 bg-white/15 px-3.5 py-1 text-xs font-extrabold text-white backdrop-blur-md">
                Bidang PIP • Periode 2026–2028
              </span>
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Ruang Baca &amp; Literasi{" "}
              <span className="bg-gradient-to-r from-white via-sky-100 to-brand-mint bg-clip-text text-transparent">
                PD IPM Pemalang
              </span>
            </h1>

            <p className="text-sm font-semibold leading-relaxed text-sky-50 sm:text-base">
              {activeCategoryInfo
                ? activeCategoryInfo.shortDesc
                : "Jelajahi koleksi E-book, Karya Ilmiah, Novel, Cerpen, Puisi, Artikel, dan Opini pelajar Muhammadiyah Kabupaten Pemalang secara daring."}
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

      {/* 2. DASHBOARD 7 KATEGORI PERPUSTAKAAN & PENCARIAN */}
      <section
        ref={categoriesSectionRef}
        className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-8 sm:scroll-mt-28 sm:px-6 lg:px-8"
      >
        {/* 7 Kartu Kategori + Kartu Semua Koleksi */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {LIBRARY_CATEGORIES.map((cat) => {
            const style = getCategoryStyle(cat.label);
            const Icon = style.Icon;
            const active = activeCategory === cat.label;
            const count = countsByCategory[cat.label] ?? 0;

            return (
              <button
                key={cat.slug}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectCategory(cat.label)}
                className={`group flex cursor-pointer flex-col justify-between rounded-3xl border-[3px] p-4 text-left transition-all active:scale-[0.98] sm:p-5 ${
                  active
                    ? "border-[#0c4a6e] bg-[#0c4a6e] text-white shadow-[5px_5px_0px_#4ade80] -translate-y-0.5"
                    : "border-[#0c4a6e] bg-white text-[#0c4a6e] shadow-[5px_5px_0px_#0c4a6e] hover:-translate-y-0.5 hover:bg-brand-ice/60"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] sm:h-11 sm:w-11 ${
                      active ? "bg-brand-mint text-[#0c4a6e]" : style.iconBg
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black sm:text-[11px] ${
                      active
                        ? "bg-white/15 text-brand-mint"
                        : "bg-sky-100 text-[#0c4a6e]"
                    }`}
                  >
                    {count} Koleksi
                  </span>
                </div>

                <div className="mt-3.5">
                  <h2 className="text-sm font-black leading-tight sm:text-base">
                    {cat.label}
                  </h2>
                  <p
                    className={`mt-1 line-clamp-2 text-[11px] font-semibold leading-relaxed sm:text-xs ${
                      active ? "text-sky-100" : "text-slate-600"
                    }`}
                  >
                    {cat.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}

          {/* Kartu ke-8: Semua Koleksi (membuat grid 4x2 simetris di Desktop) */}
          <button
            type="button"
            aria-pressed={activeCategory === "ALL"}
            onClick={() => handleSelectCategory("ALL")}
            className={`group flex cursor-pointer flex-col justify-between rounded-3xl border-[3px] p-4 text-left transition-all active:scale-[0.98] sm:p-5 ${
              activeCategory === "ALL"
                ? "border-[#0c4a6e] bg-[#0c4a6e] text-white shadow-[5px_5px_0px_#4ade80] -translate-y-0.5"
                : "border-[#0c4a6e] bg-brand-ice/70 text-[#0c4a6e] shadow-[5px_5px_0px_#0c4a6e] hover:-translate-y-0.5 hover:bg-brand-ice"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] sm:h-11 sm:w-11 ${
                  activeCategory === "ALL"
                    ? "bg-brand-mint text-[#0c4a6e]"
                    : "bg-white text-[#0c4a6e]"
                }`}
              >
                <Sparkles className="h-5 w-5" />
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-black sm:text-[11px] ${
                  activeCategory === "ALL"
                    ? "bg-white/15 text-brand-mint"
                    : "bg-white text-[#0c4a6e]"
                }`}
              >
                {initialItems.length} Total
              </span>
            </div>

            <div className="mt-3.5">
              <h2 className="text-sm font-black leading-tight sm:text-base">
                Semua Koleksi
              </h2>
              <p
                className={`mt-1 line-clamp-2 text-[11px] font-semibold leading-relaxed sm:text-xs ${
                  activeCategory === "ALL" ? "text-sky-100" : "text-slate-600"
                }`}
              >
                Tampilkan seluruh koleksi bacaan lintas 7 kategori.
              </p>
            </div>
          </button>
        </div>

        {/* Bar Pencarian */}
        <div className="mt-5 flex flex-col gap-3 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-3.5 shadow-[5px_5px_0px_#0c4a6e] sm:flex-row sm:items-center sm:p-4">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-blue" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul e-book, karya ilmiah, novel, cerpen, puisi, artikel, opini, atau penulis..."
              aria-label="Cari koleksi perpustakaan"
              className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/70 py-2.5 pr-10 pl-11 text-sm font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-brand-blue focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full bg-slate-200/80 p-1 text-slate-600 hover:bg-slate-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2.5 text-xs font-black text-[#0c4a6e]">
            <Library className="h-3.5 w-3.5" />
            <span>
              {activeCategory === "ALL" ? "Semua" : activeCategory}:{" "}
              {filteredItems.length} Koleksi
            </span>
          </div>
        </div>
      </section>

      {/* 3. GRID KOLEKSI (TARGET AUTO-SCROLL SAAT KATEGORI DIKLIK) */}
      <section
        ref={resultsSectionRef}
        id="koleksi-perpustakaan"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-9 sm:scroll-mt-28 sm:px-6 lg:px-8"
      >
        {/* Header Penanda Kategori Aktif */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b-2 border-sky-100 pb-4">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-brand-blue">
              Menampilkan Kategori
            </p>
            <h2 className="mt-0.5 text-xl font-black text-[#0c4a6e] sm:text-2xl">
              {activeCategory === "ALL"
                ? "Semua Koleksi Perpustakaan"
                : `Koleksi ${activeCategory}`}{" "}
              <span className="text-base font-extrabold text-brand-blue">
                ({filteredItems.length})
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => scrollToElement(categoriesSectionRef.current)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-white px-3.5 py-1.5 text-xs font-black text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 hover:bg-brand-ice"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>Ganti Kategori</span>
          </button>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-8 text-center shadow-[6px_6px_0px_#0c4a6e]">
            <Library className="mx-auto h-10 w-10 text-brand-blue" />
            <p className="mt-3 text-lg font-black text-[#0c4a6e]">
              Belum ada koleksi ditemukan
            </p>
            <p className="mt-1.5 text-xs font-semibold text-slate-600 sm:text-sm">
              {searchQuery
                ? `Tidak ada bacaan yang cocok dengan kata kunci "${searchQuery}".`
                : `Koleksi pada kategori ${
                    activeCategory === "ALL" ? "Perpustakaan" : activeCategory
                  } sedang disiapkan oleh Admin dan Bidang PIP.`}
            </p>
            {(searchQuery || activeCategory !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  handleSelectCategory("ALL");
                }}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
              >
                Tampilkan Semua Koleksi
              </button>
            )}
          </div>
        ) : (
          <div
            key={activeCategory}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredItems.map((item, idx) => {
              const style = getCategoryStyle(item.category);
              const Icon = style.Icon;
              const isPdf = resolveLibraryContentMode(item) === "pdf";

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0.01, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: Math.min(idx, 5) * 0.04 }}
                  className="group flex flex-col overflow-hidden rounded-[28px] border-[3px] border-[#0c4a6e] bg-white shadow-[6px_6px_0px_#0c4a6e] transition-transform hover:-translate-y-1"
                >
                  {/* Sampul */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b-[3px] border-[#0c4a6e] bg-[#0c4a6e]">
                    {item.coverUrl ? (
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${style.gradient} p-6 text-center text-white`}
                      >
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white/40 bg-white/15 backdrop-blur-xs">
                          <Icon className="h-7 w-7 text-brand-mint" />
                        </div>
                        <span className="mt-3 text-[11px] font-black uppercase tracking-widest text-sky-100">
                          Perpustakaan PD IPM Pemalang
                        </span>
                      </div>
                    )}

                    {/* Badge Kategori */}
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-[11px] font-black shadow-[2px_2px_0px_#0c4a6e] ${style.badge}`}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{item.category}</span>
                      </span>
                    </div>

                    {/* Badge Mode Baca PDF */}
                    {isPdf && (
                      <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full border border-white/30 bg-[#082f49]/90 px-2.5 py-1 text-[10px] font-black text-brand-mint backdrop-blur-xs">
                        <Lock className="h-3 w-3" />
                        <span>PDF Baca Online</span>
                      </span>
                    )}
                  </div>

                  {/* Isi Kartu */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-extrabold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-brand-blue" />
                          <span>{item.author}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-brand-blue" />
                          <span>{item.year || item.publishedAt}</span>
                        </span>
                        {!isPdf && item.readTime && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-brand-blue" />
                            <span>{item.readTime}</span>
                          </span>
                        )}
                        {isPdf && item.pagesLabel && (
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5 text-brand-blue" />
                            <span>{item.pagesLabel}</span>
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2.5 line-clamp-2 text-lg font-black leading-snug text-[#0c4a6e] group-hover:text-brand-blue">
                        <Link
                          href={`/perpustakaan/${encodeURIComponent(item.slug)}`}
                        >
                          {item.title}
                        </Link>
                      </h3>

                      <p className="mt-2 line-clamp-3 text-xs font-semibold leading-relaxed text-slate-600 sm:text-sm">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-sky-100 pt-4">
                      <Link
                        href={`/perpustakaan/${encodeURIComponent(item.slug)}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 active:scale-95"
                      >
                        <span>{style.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
