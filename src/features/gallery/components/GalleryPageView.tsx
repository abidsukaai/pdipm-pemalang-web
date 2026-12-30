"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  Sparkles,
  ExternalLink,
  FolderOpen,
  Images,
} from "lucide-react";
import {
  GALLERY_DRIVE_URL,
  GALLERY_PHOTOS,
  GalleryPhotoItem,
} from "@/features/gallery/data/gallery-mock";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

interface GalleryPageViewProps {
  initialPhotos?: GalleryPhotoItem[];
  initialDriveUrl?: string;
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 24,
};

function getValidDriveUrl(rawUrl?: string): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;
  if (/ganti-dengan|placeholder/i.test(trimmed)) return null;
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
}

export function GalleryPageView({
  initialPhotos = GALLERY_PHOTOS,
  initialDriveUrl = GALLERY_DRIVE_URL,
}: GalleryPageViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const validDriveUrl = useMemo(
    () => getValidDriveUrl(initialDriveUrl),
    [initialDriveUrl]
  );

  const filteredPhotos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return initialPhotos;

    return initialPhotos.filter((item) => {
      return (
        item.title.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.dateLabel.toLowerCase().includes(query) ||
        item.caption.toLowerCase().includes(query)
      );
    });
  }, [initialPhotos, searchQuery]);

  const activePhoto: GalleryPhotoItem | null =
    activeIndex !== null ? filteredPhotos[activeIndex] ?? null : null;

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handlePrev = () => {
    if (activeIndex === null || filteredPhotos.length === 0) return;
    setActiveIndex(
      (activeIndex - 1 + filteredPhotos.length) % filteredPhotos.length
    );
  };

  const handleNext = () => {
    if (activeIndex === null || filteredPhotos.length === 0) return;
    setActiveIndex((activeIndex + 1) % filteredPhotos.length);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null || filteredPhotos.length === 0
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null || filteredPhotos.length === 0
            ? null
            : (prev + 1) % filteredPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, filteredPhotos.length]);

  const activePhotoUrl =
    activePhoto?.imageUrl?.trim() && !failedImages[activePhoto.id]
      ? activePhoto.imageUrl.trim()
      : "";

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
                <span>Arsip Visual</span>
              </span>
              <span className="rounded-full border border-white/40 bg-white/15 px-3.5 py-1 text-xs font-extrabold text-white backdrop-blur-md">
                {initialPhotos.length} Dokumentasi Pilihan
              </span>
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Galeri Kegiatan{" "}
              <span className="bg-gradient-to-r from-white via-sky-100 to-brand-mint bg-clip-text text-transparent">
                PD IPM Pemalang
              </span>
            </h1>

            <p className="text-sm font-semibold leading-relaxed text-sky-50 sm:text-base">
              {validDriveUrl
                ? "Rekam jejak gerak pelajar Muhammadiyah Kabupaten Pemalang. Klik foto untuk memperbesar, atau buka arsip lengkap melalui Google Drive resmi kami."
                : "Rekam jejak gerak pelajar Muhammadiyah Kabupaten Pemalang. Klik foto di bawah untuk memperbesar dokumentasi kegiatan."}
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

      {/* 2. BAR KONTROL */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <div className="flex flex-col gap-3.5 rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-3.5 shadow-[5px_5px_0px_#0c4a6e] sm:gap-4 sm:p-4 sm:shadow-[6px_6px_0px_#0c4a6e] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <motion.button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveIndex(null);
              }}
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-4 py-2 text-xs font-black text-white shadow-[3px_3px_0px_#0c4a6e]"
            >
              <Images className="h-3.5 w-3.5 text-brand-mint" />
              <span>Semua Dokumentasi</span>
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px]">
                {filteredPhotos.length}
              </span>
            </motion.button>

            {validDriveUrl && (
              <motion.a
                href={validDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-colors hover:brightness-105"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>Lihat Semua Dokumentasi</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </motion.a>
            )}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-blue" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveIndex(null);
              }}
              placeholder="Cari judul foto atau lokasi..."
              aria-label="Cari dokumentasi"
              className="w-full rounded-2xl border-2 border-sky-100 bg-brand-ice/60 py-2 pr-9 pl-10 text-sm font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-brand-blue focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full bg-slate-200 p-1 text-slate-600 hover:bg-slate-300"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. GRID FOTO (2 KOLOM KE BAWAH DI HP, 3 KOLOM DI DESKTOP) */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        {filteredPhotos.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-8 text-center shadow-[6px_6px_0px_#0c4a6e]">
            <p className="text-lg font-black text-[#0c4a6e]">
              Dokumentasi tidak ditemukan
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              {validDriveUrl
                ? "Coba kata kunci lain atau buka arsip lengkap kami di Google Drive."
                : "Coba kata kunci lain atau reset pencarian untuk melihat seluruh dokumentasi."}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="cursor-pointer rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-5 py-2 text-xs font-black text-white shadow-[3px_3px_0px_#0c4a6e]"
              >
                Reset Pencarian
              </button>
              {validDriveUrl && (
                <a
                  href={validDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Buka Google Drive</span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
            {filteredPhotos.map((photo, idx) => {
              const photoUrl = photo.imageUrl?.trim() ?? "";
              const showPhoto = Boolean(photoUrl && !failedImages[photo.id]);
              const cleanTitle = photo.title?.trim() || "Dokumentasi Kegiatan";

              return (
                <motion.button
                  key={photo.id}
                  type="button"
                  initial={{ opacity: 0.01, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.32, delay: (idx % 3) * 0.05 }}
                  whileHover={{ y: -5, scale: 1.015 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveIndex(idx)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 border-[#0c4a6e] bg-white text-left shadow-[4px_4px_0px_#0c4a6e] sm:rounded-[28px] sm:border-[3px] sm:shadow-[6px_6px_0px_#0c4a6e]"
                >
                  <div
                    className={`relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden bg-[#0c4a6e] bg-gradient-to-br p-2.5 text-white sm:p-5 ${photo.gradient}`}
                  >
                    {showPhoto && (
                      <img
                        src={photoUrl}
                        alt={cleanTitle}
                        loading="lazy"
                        decoding="async"
                        onError={() => markImageFailed(photo.id)}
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
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#0c4a6e] bg-white text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] transition-transform group-hover:scale-110 sm:h-9 sm:w-9 sm:border-2">
                        <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </span>
                    </div>

                    <div className="relative z-10">
                      <p className="text-[10px] font-bold text-sky-100 sm:text-xs">
                        {photo.dateLabel}
                      </p>
                      <h2 className="mt-0.5 line-clamp-2 text-xs font-black leading-snug text-white sm:mt-1 sm:text-lg">
                        {cleanTitle}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1.5 bg-white px-2.5 py-2 text-[10px] font-bold text-slate-600 sm:px-5 sm:py-3.5 sm:text-xs">
                    <span className="inline-flex min-w-0 items-center gap-1 sm:gap-1.5">
                      <MapPin className="h-3 w-3 shrink-0 text-emerald-600 sm:h-3.5 sm:w-3.5" />
                      <span className="truncate">{photo.location}</span>
                    </span>
                    <span className="hidden shrink-0 font-black text-brand-blue sm:inline">
                      Perbesar →
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </section>

      {/* LIGHTBOX */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              key={activePhoto.id}
              role="dialog"
              aria-modal="true"
              aria-labelledby="gallery-lightbox-title"
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-[32px] border-[3px] border-[#0c4a6e] bg-white shadow-[12px_12px_0px_#0c4a6e]"
            >
              <div
                className={`relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-[#0c4a6e] bg-gradient-to-br p-5 text-white sm:p-6 ${activePhoto.gradient}`}
              >
                {activePhotoUrl && (
                  <img
                    src={activePhotoUrl}
                    alt={activePhoto.title}
                    onError={() => markImageFailed(activePhoto.id)}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}

                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${
                    activePhotoUrl
                      ? "from-[#082f49]/85 via-[#082f49]/20 to-black/25"
                      : "from-[#082f49]/75 via-[#082f49]/15 to-transparent"
                  }`}
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e]">
                    Dokumentasi {activeIndex + 1} / {filteredPhotos.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex(null)}
                    aria-label="Tutup lightbox"
                    className="cursor-pointer rounded-full border border-white/40 bg-black/35 p-2 text-white hover:bg-black/55"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {filteredPhotos.length > 1 && (
                  <div className="relative z-10 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Foto sebelumnya"
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#0c4a6e] bg-white text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:scale-110"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Foto berikutnya"
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-[#0c4a6e] bg-white text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:scale-110"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                )}

                <div className="relative z-10">
                  <h3
                    id="gallery-lightbox-title"
                    className="text-lg font-black leading-snug sm:text-2xl"
                  >
                    {activePhoto.title}
                  </h3>
                </div>
              </div>

              <div className="space-y-3 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4 text-xs font-extrabold text-brand-blue-deep">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {activePhoto.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                      {activePhoto.location}
                    </span>
                  </div>

                  {validDriveUrl && (
                    <a
                      href={validDriveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-black text-brand-blue hover:underline"
                    >
                      <span>Arsip Google Drive</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                <p className="text-sm font-medium leading-relaxed text-slate-600">
                  {activePhoto.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
