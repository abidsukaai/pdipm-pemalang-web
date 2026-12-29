"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Newspaper,
  Images,
  Share2,
  Check,
  X,
  Eye,
  Flame,
} from "lucide-react";
import {
  GALLERY_HIGHLIGHTS,
  HomeEventItem,
  LATEST_ARTICLES,
  UPCOMING_EVENTS,
} from "@/features/home/data/home-mock";

export interface LiveHomeArticle {
  id: string;
  slug: string;
  category: string;
  publishedAt: string;
  readTime: string;
  featured?: boolean;
  imageUrl?: string;
  title: string;
  excerpt: string;
  accentFrom: string;
  accentTo: string;
}

export interface LiveHomeGalleryItem {
  id: string;
  title: string;
  dateLabel: string;
  location?: string;
  caption: string;
  imageUrl?: string;
  gradient: string;
}

interface HomeHighlightsProps {
  initialEvents?: HomeEventItem[];
  initialArticles?: LiveHomeArticle[];
  initialGallery?: LiveHomeGalleryItem[];
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 24,
};

const EVENT_CARD_THEMES: Record<
  HomeEventItem["accent"],
  {
    wrapper: string;
    dateBox: string;
    badge: string;
    title: string;
    meta: string;
    pinColor: string;
  }
> = {
  sky: {
    wrapper:
      "bg-gradient-to-br from-[#38bdf8] to-[#0284c7] text-white border-2 border-white/35 shadow-[0_14px_30px_-10px_rgba(2,132,199,0.55)]",
    dateBox: "bg-white text-[#0369a1]",
    badge: "bg-white/20 text-white border border-white/35",
    title: "text-white",
    meta: "text-sky-50",
    pinColor: "text-brand-mint",
  },
  mint: {
    wrapper:
      "bg-gradient-to-br from-[#4ade80] to-[#22c55e] text-[#052e16] border-2 border-white/50 shadow-[0_14px_30px_-10px_rgba(34,197,94,0.45)]",
    dateBox: "bg-[#0c4a6e] text-white",
    badge: "bg-[#0c4a6e]/15 text-[#052e16] border border-[#0c4a6e]/20",
    title: "text-[#052e16]",
    meta: "text-[#052e16]/90",
    pinColor: "text-[#0c4a6e]",
  },
  blue: {
    wrapper:
      "bg-gradient-to-br from-[#0284c7] to-[#0c4a6e] text-white border-2 border-sky-300/40 shadow-[0_14px_30px_-10px_rgba(12,74,110,0.55)]",
    dateBox: "bg-brand-mint text-[#0c4a6e]",
    badge: "bg-white/15 text-sky-100 border border-white/25",
    title: "text-white",
    meta: "text-sky-100",
    pinColor: "text-brand-mint",
  },
};

export function HomeHighlights({
  initialEvents = UPCOMING_EVENTS,
  initialArticles = LATEST_ARTICLES,
  initialGallery = GALLERY_HIGHLIGHTS,
}: HomeHighlightsProps) {
  const [selectedEvent, setSelectedEvent] = useState<HomeEventItem | null>(
    null
  );
  const [selectedPhoto, setSelectedPhoto] =
    useState<LiveHomeGalleryItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedEvent && !selectedPhoto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedEvent(null);
        setSelectedPhoto(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedEvent, selectedPhoto]);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleShareEvent = async (item: HomeEventItem) => {
    const shareUrl = `${window.location.origin}/kegiatan/${encodeURIComponent(
      item.slug
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  // Pisahkan 1 Berita Utama besar + maksimal 2 berita pendukung
  const headlineArticle =
    initialArticles.find((a) => a.featured) ?? initialArticles[0] ?? null;
  const sideArticles = headlineArticle
    ? initialArticles.filter((a) => a.id !== headlineArticle.id).slice(0, 2)
    : [];

  const headlineImageUrl =
    headlineArticle?.imageUrl?.trim() &&
    !failedImages[`news-${headlineArticle.id}`]
      ? headlineArticle.imageUrl.trim()
      : "";

  const selectedPhotoUrl =
    selectedPhoto?.imageUrl?.trim() && !failedImages[selectedPhoto.id]
      ? selectedPhoto.imageUrl.trim()
      : "";

  // Tampilkan hanya item yang memiliki foto nyata (fallback ke semua item jika belum ada foto sama sekali)
  const realPhotos = initialGallery.filter((item) =>
    Boolean(item.imageUrl?.trim() && !failedImages[item.id])
  );
  const visibleGallery =
    realPhotos.length > 0 ? realPhotos : initialGallery;

  const galleryGridClass =
    visibleGallery.length === 1
      ? "grid-cols-1 max-w-md"
      : visibleGallery.length === 2
      ? "grid-cols-2"
      : visibleGallery.length === 3
      ? "grid-cols-2 lg:grid-cols-3"
      : "grid-cols-2 lg:grid-cols-4";

  return (
    <div className="space-y-10 pb-8 sm:space-y-16">
      {/* =========================================================
          3. BLOK BERWARNA AGENDA KEGIATAN (SWIPE HORIZONTAL DI HP)
         ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[26px] bg-[#0c4a6e] p-4 shadow-[0_24px_60px_-20px_rgba(12,74,110,0.5)] sm:rounded-[32px] sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-sky/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-brand-mint/25 blur-3xl"
          />

          <div className="relative z-10">
            <div className="mb-5 flex items-end justify-between gap-3 sm:mb-8">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-mint px-3 py-1 text-[11px] font-extrabold text-[#0c4a6e] sm:px-3.5 sm:text-xs">
                  <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  <span>Agenda Mendatang</span>
                </span>
                <h2 className="mt-2 text-lg font-extrabold tracking-tight text-white sm:mt-3 sm:text-3xl">
                  Kegiatan Terdekat
                </h2>
              </div>

              <motion.div
                whileHover={{ x: 3 }}
                transition={SPRING}
                className="shrink-0"
              >
                <Link
                  href="/kegiatan"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3.5 py-2 text-[11px] font-extrabold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#0c4a6e] sm:gap-2 sm:px-5 sm:py-2.5 sm:text-xs"
                >
                  <span className="sm:hidden">Kalender</span>
                  <span className="hidden sm:inline">Kalender Lengkap</span>
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Link>
              </motion.div>
            </div>

            {initialEvents.length === 0 ? (
              <div className="rounded-2xl border border-white/25 bg-white/10 p-6 text-center text-sm font-bold text-sky-100 sm:rounded-3xl sm:p-8">
                Belum ada jadwal kegiatan terdaftar saat ini.
              </div>
            ) : (
              <>
                <div className="-mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0">
                  {initialEvents.map((event, idx) => {
                    const theme =
                      EVENT_CARD_THEMES[event.accent] ?? EVENT_CARD_THEMES.blue;
                    return (
                      <motion.article
                        key={event.id}
                        initial={{ opacity: 0.01, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.05 }}
                        transition={{ duration: 0.35, delay: idx * 0.06 }}
                        whileHover={{ y: -6, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedEvent(event)}
                        className={`group flex w-[78vw] max-w-[300px] shrink-0 snap-start cursor-pointer flex-col justify-between rounded-2xl p-4 sm:rounded-3xl sm:p-6 md:w-auto md:max-w-none ${theme.wrapper}`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2.5 sm:gap-3">
                            <div
                              className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl shadow-md sm:h-14 sm:w-14 sm:rounded-2xl ${theme.dateBox}`}
                            >
                              <span className="text-lg font-black leading-none sm:text-xl">
                                {event.dayNumber}
                              </span>
                              <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider sm:text-[10px]">
                                {event.monthShort}
                              </span>
                            </div>

                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold sm:px-3 sm:py-1 sm:text-[11px] ${theme.badge}`}
                            >
                              {event.category}
                            </span>
                          </div>

                          <h3
                            className={`mt-4 line-clamp-2 text-base font-extrabold leading-snug sm:mt-5 sm:line-clamp-none sm:text-lg ${theme.title}`}
                          >
                            {event.title}
                          </h3>
                        </div>

                        <div
                          className={`mt-4 space-y-1.5 border-t border-current/15 pt-3 text-[11px] font-bold sm:mt-5 sm:space-y-2 sm:pt-4 sm:text-xs ${theme.meta}`}
                        >
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{event.dateLabel}</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPin
                              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${theme.pinColor}`}
                            />
                            <span className="line-clamp-1 leading-snug sm:line-clamp-none">
                              {event.location}
                            </span>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>

                {initialEvents.length > 1 && (
                  <p className="mt-2 text-right text-[10px] font-bold text-sky-200/85 md:hidden">
                    Geser ke samping untuk agenda lainnya →
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          4. CUPLIKAN BERITA TERBARU (1 BESAR + 2 SEJAJAR DI HP)
         ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-3 sm:mb-8">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sky-light px-3 py-1 text-[11px] font-extrabold text-brand-blue-deep sm:px-3.5 sm:text-xs">
              <Newspaper className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>Publikasi &amp; Literasi</span>
            </span>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-brand-navy sm:mt-2.5 sm:text-3xl">
              Berita &amp; Opini Terbaru
            </h2>
          </div>

          <motion.div
            whileHover={{ x: 3 }}
            transition={SPRING}
            className="shrink-0"
          >
            <Link
              href="/berita"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-brand-blue hover:text-brand-blue-deep sm:gap-1.5 sm:text-sm"
            >
              <span>Semua Berita</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </motion.div>
        </div>

        {!headlineArticle ? (
          <div className="rounded-3xl border-2 border-dashed border-sky-200 bg-white p-8 text-center text-sm font-bold text-slate-500">
            Belum ada berita yang diterbitkan saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-12">
            {/* KIRI / ATAS: BERITA UTAMA BESAR */}
            <motion.article
              initial={{ opacity: 0.01, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.35 }}
              whileHover={{ y: -5 }}
              className={`group relative overflow-hidden rounded-[24px] border-[2.5px] border-[#0c4a6e] bg-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e] sm:rounded-[32px] sm:border-[3px] sm:shadow-[7px_7px_0px_#0c4a6e] ${
                sideArticles.length > 0 ? "lg:col-span-7" : "lg:col-span-12"
              }`}
            >
              <Link
                href={`/berita/${encodeURIComponent(headlineArticle.slug)}`}
                className="relative flex min-h-[260px] h-full flex-col justify-end p-4 text-white sm:min-h-[420px] sm:p-8 lg:min-h-[500px]"
              >
                {/* Latar Foto Sampul / Gradasi Gelap Cadangan */}
                <div className="absolute inset-0">
                  {headlineImageUrl ? (
                    <img
                      src={headlineImageUrl}
                      alt={headlineArticle.title}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        markImageFailed(`news-${headlineArticle.id}`)
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="relative h-full w-full bg-[#0c4a6e] bg-gradient-to-br from-[#0369a1] via-[#0c4a6e] to-[#082f49]">
                      {headlineArticle.accentFrom && headlineArticle.accentTo ? (
                        <div
                          className={`absolute inset-0 bg-gradient-to-br ${headlineArticle.accentFrom} ${headlineArticle.accentTo} opacity-75`}
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-[#06263a]/45" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06263a]/95 via-[#06263a]/60 to-[#06263a]/20" />
                </div>

                {/* Konten Overlay */}
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#0c4a6e] bg-white px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e] sm:px-3 sm:py-1 sm:text-[11px]">
                      <Flame className="h-3 w-3 text-amber-500 sm:h-3.5 sm:w-3.5" />
                      <span>Berita Utama</span>
                    </span>
                    <span className="rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e] sm:px-3 sm:py-1 sm:text-[11px]">
                      {headlineArticle.category}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold text-amber-300 sm:mt-3 sm:gap-2 sm:text-xs">
                    <span>{headlineArticle.publishedAt}</span>
                    <span className="text-white/50">•</span>
                    <span className="inline-flex items-center gap-1 text-sky-200">
                      <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      {headlineArticle.readTime}
                    </span>
                  </div>

                  <h3 className="mt-1.5 line-clamp-2 text-lg font-black uppercase leading-tight tracking-tight text-white sm:mt-2.5 sm:line-clamp-none sm:text-3xl">
                    {headlineArticle.title}
                  </h3>

                  <p className="mt-2 line-clamp-2 max-w-2xl text-xs font-medium leading-relaxed text-sky-50/95 sm:mt-3 sm:line-clamp-3 sm:text-sm">
                    {headlineArticle.excerpt}
                  </p>

                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-3 py-1.5 text-[11px] font-black text-white backdrop-blur-xs transition-colors group-hover:bg-brand-mint group-hover:text-[#0c4a6e] sm:mt-5 sm:gap-2 sm:border-2 sm:px-4 sm:py-2 sm:text-xs">
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1 sm:h-3.5 sm:w-3.5" />
                  </span>
                </div>
              </Link>
            </motion.article>

            {/* BAWAH (2 KOLOM SEJAJAR DI HP) / KANAN (BERTUMPUK DI DESKTOP) */}
            {sideArticles.length > 0 && (
              <div
                className={`grid gap-3 sm:gap-5 lg:col-span-5 lg:grid-cols-1 ${
                  sideArticles.length === 1
                    ? "grid-cols-1 lg:grid-rows-1"
                    : "grid-cols-2 lg:grid-rows-2"
                }`}
              >
                {sideArticles.map((article, idx) => {
                  const articleImageUrl =
                    article.imageUrl?.trim() &&
                    !failedImages[`news-${article.id}`]
                      ? article.imageUrl.trim()
                      : "";

                  return (
                    <motion.article
                      key={article.id}
                      initial={{ opacity: 0.01, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.05 }}
                      transition={{ duration: 0.35, delay: (idx + 1) * 0.06 }}
                      whileHover={{ y: -5 }}
                      className="group relative overflow-hidden rounded-2xl border-[2.5px] border-[#0c4a6e] bg-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:rounded-[28px] sm:border-[3px] sm:shadow-[6px_6px_0px_#0c4a6e]"
                    >
                      <Link
                        href={`/berita/${encodeURIComponent(article.slug)}`}
                        className="relative flex min-h-[175px] h-full flex-col justify-end p-3 text-white sm:min-h-[230px] sm:p-6"
                      >
                        <div className="absolute inset-0">
                          {articleImageUrl ? (
                            <img
                              src={articleImageUrl}
                              alt={article.title}
                              loading="lazy"
                              decoding="async"
                              onError={() =>
                                markImageFailed(`news-${article.id}`)
                              }
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="relative h-full w-full bg-[#0c4a6e] bg-gradient-to-br from-[#0369a1] via-[#0c4a6e] to-[#082f49]">
                              {article.accentFrom && article.accentTo ? (
                                <div
                                  className={`absolute inset-0 bg-gradient-to-br ${article.accentFrom} ${article.accentTo} opacity-75`}
                                />
                              ) : null}
                              <div className="absolute inset-0 bg-[#06263a]/45" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#06263a]/95 via-[#06263a]/60 to-[#06263a]/20" />
                        </div>

                        <div className="relative z-10">
                          <span className="inline-block max-w-full truncate rounded-full border border-[#0c4a6e] bg-brand-mint px-2 py-0.5 text-[9.5px] font-black text-[#0c4a6e] sm:px-3 sm:text-[11px]">
                            {article.category}
                          </span>

                          <p className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px] font-extrabold text-amber-300 sm:mt-2.5 sm:gap-2 sm:text-[11px]">
                            <span>{article.publishedAt}</span>
                            <span className="hidden text-white/50 sm:inline">
                              •
                            </span>
                            <span className="hidden items-center gap-1 text-sky-200 sm:inline-flex">
                              <Clock className="h-3 w-3" />
                              {article.readTime}
                            </span>
                          </p>

                          <h3 className="mt-1 line-clamp-3 text-xs font-black uppercase leading-snug text-white sm:text-xl">
                            {article.title}
                          </h3>
                        </div>
                      </Link>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* =========================================================
          5. CUPLIKAN GALERI FOTO KEGIATAN
         ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-3 sm:mb-8">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-brand-ice px-3 py-1 text-[11px] font-extrabold text-brand-blue sm:px-3.5 sm:text-xs">
              <Images className="h-3 w-3 text-brand-mint sm:h-3.5 sm:w-3.5" />
              <span>Dokumentasi</span>
            </span>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-brand-navy sm:mt-2.5 sm:text-3xl">
              Cuplikan Galeri
            </h2>
          </div>

          <motion.div
            whileHover={{ x: 3 }}
            transition={SPRING}
            className="shrink-0"
          >
            <Link
              href="/galeri"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-brand-blue hover:text-brand-blue-deep sm:gap-1.5 sm:text-sm"
            >
              <span className="sm:hidden">Semua Galeri</span>
              <span className="hidden sm:inline">Buka Semua Galeri</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </motion.div>
        </div>

        <div className={`grid gap-3 sm:gap-5 ${galleryGridClass}`}>
          {visibleGallery.map((item, idx) => {
            const photoUrl = item.imageUrl?.trim() ?? "";
            const showPhoto = Boolean(photoUrl && !failedImages[item.id]);

            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0.01, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedPhoto(item)}
                className="group relative cursor-pointer overflow-hidden rounded-2xl text-left shadow-md sm:rounded-3xl"
              >
                <div
                  className={`relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden bg-[#0c4a6e] bg-gradient-to-br p-3 text-white sm:p-5 ${item.gradient}`}
                >
                  {showPhoto && (
                    <img
                      src={photoUrl}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      onError={() => markImageFailed(item.id)}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}

                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${
                      showPhoto
                        ? "from-[#082f49]/90 via-[#082f49]/25 to-transparent"
                        : "from-[#082f49]/75 via-[#082f49]/15 to-transparent"
                    }`}
                  />

                  <div className="relative z-10 flex justify-end">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/40 bg-white/20 text-white backdrop-blur-md transition-transform group-hover:scale-110 sm:h-8 sm:w-8">
                      <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                    </span>
                  </div>

                  <div className="relative z-10">
                    <p className="text-[10px] font-bold text-sky-100 sm:text-[11px]">
                      {item.dateLabel}
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 text-xs font-extrabold leading-snug text-white sm:mt-1 sm:text-sm">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          POP-UP MODAL RINGKAS AGENDA
         ========================================================= */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedEvent(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="home-event-modal-title"
              initial={{ opacity: 0, scale: 0.88, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-2xl"
            >
              <div className="bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#38bdf8] p-5 text-white sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full border border-white/35 bg-white/20 px-3 py-1 text-xs font-extrabold">
                    {selectedEvent.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    aria-label="Tutup modal agenda"
                    className="rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <h3
                  id="home-event-modal-title"
                  className="mt-4 text-lg font-extrabold leading-snug sm:text-xl"
                >
                  {selectedEvent.title}
                </h3>
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                <div className="space-y-2.5 rounded-2xl border border-sky-100 bg-brand-ice p-4 text-sm font-bold text-slate-700">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 shrink-0 text-brand-blue" />
                    <span>{selectedEvent.dateLabel}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{selectedEvent.location}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => handleShareEvent(selectedEvent)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-blue to-brand-sky px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-500/25"
                  >
                    {copiedId === selectedEvent.id ? (
                      <>
                        <Check className="h-4 w-4 text-brand-mint" />
                        <span>Tautan Disalin!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4" />
                        <span>Share Agenda</span>
                      </>
                    )}
                  </motion.button>

                  <Link
                    href={`/kegiatan/${encodeURIComponent(selectedEvent.slug)}`}
                    onClick={() => setSelectedEvent(null)}
                    className="inline-flex items-center justify-center rounded-full border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Detail Lengkap
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          POP-UP LIGHTBOX PREVIEW GALERI
         ========================================================= */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="home-gallery-modal-title"
              initial={{ opacity: 0, scale: 0.88, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/25 bg-white shadow-2xl"
            >
              <div
                className={`relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-[#0c4a6e] bg-gradient-to-br p-5 text-white sm:p-6 ${selectedPhoto.gradient}`}
              >
                {selectedPhotoUrl && (
                  <img
                    src={selectedPhotoUrl}
                    alt={selectedPhoto.title}
                    onError={() => markImageFailed(selectedPhoto.id)}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}

                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${
                    selectedPhotoUrl
                      ? "from-[#082f49]/85 via-[#082f49]/20 to-black/25"
                      : "from-[#082f49]/75 via-[#082f49]/15 to-transparent"
                  }`}
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  {selectedPhoto.location ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-black/30 px-3 py-1 text-xs font-extrabold backdrop-blur-md">
                      <MapPin className="h-3 w-3 text-brand-mint" />
                      <span>{selectedPhoto.location}</span>
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(null)}
                    aria-label="Tutup preview foto"
                    className="cursor-pointer rounded-full bg-black/30 p-2 text-white hover:bg-black/50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="relative z-10">
                  <p className="text-xs font-bold text-sky-100">
                    {selectedPhoto.dateLabel}
                  </p>
                  <h3
                    id="home-gallery-modal-title"
                    className="mt-1 text-lg font-extrabold sm:text-xl"
                  >
                    {selectedPhoto.title}
                  </h3>
                </div>
              </div>

              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <p className="text-sm leading-relaxed text-slate-600">
                  {selectedPhoto.caption}
                </p>
                <Link
                  href="/galeri"
                  onClick={() => setSelectedPhoto(null)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand-blue px-4 py-2 text-xs font-extrabold text-white hover:bg-brand-blue-deep"
                >
                  <span>Buka Galeri</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
