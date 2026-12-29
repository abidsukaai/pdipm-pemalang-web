"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  ShieldAlert,
} from "lucide-react";
import {
  LibraryCategory,
  toGoogleDrivePreviewUrl,
} from "@/features/library/data/library-mock";

interface LibraryPdfReaderProps {
  title: string;
  category: LibraryCategory;
  driveUrl?: string;
  pagesLabel?: string;
  year?: string;
}

export function LibraryPdfReader({
  title,
  category,
  driveUrl,
  pagesLabel,
  year,
}: LibraryPdfReaderProps) {
  const previewUrl = toGoogleDrivePreviewUrl(driveUrl);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  if (!previewUrl) {
    return (
      <div className="rounded-3xl border-2 border-amber-400 bg-amber-50 p-6 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-600" />
        <p className="mt-2 text-sm font-black text-amber-900">
          Pratinjau PDF belum tersedia
        </p>
        <p className="mt-1 text-xs font-semibold text-amber-800">
          Tautan Google Drive untuk dokumen ini belum valid atau belum diisi oleh Admin / Bidang PIP.
        </p>
      </div>
    );
  }

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 flex flex-col bg-[#082f49] p-3 sm:p-5"
          : "overflow-hidden rounded-3xl border-[3px] border-[#0c4a6e] bg-[#082f49] shadow-[6px_6px_0px_#0c4a6e]"
      }
    >
      {/* Toolbar Atas (Tanpa Tombol Unduh) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-white/15 bg-[#0c4a6e] px-4 py-3 text-white">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-mint px-3 py-1 text-[11px] font-black text-[#0c4a6e]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{category}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-extrabold text-sky-100">
            <Lock className="h-3 w-3 text-brand-mint" />
            <span>Mode Baca Saja</span>
          </span>
          {(pagesLabel || year) && (
            <span className="hidden truncate text-xs font-bold text-sky-200 sm:inline">
              {[pagesLabel, year].filter(Boolean).join(" • ")}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsFullscreen((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-black text-white transition-colors hover:bg-white/25"
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Keluar Layar Penuh</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Layar Penuh</span>
            </>
          )}
        </button>
      </div>

      {/* Area Iframe PDF Google Drive */}
      <div
        className={`relative w-full bg-slate-900 select-none ${
          isFullscreen ? "flex-1" : "h-[72vh] min-h-[500px] sm:h-[78vh]"
        }`}
      >
        {!isLoaded && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#082f49] text-sky-100">
            <Loader2 className="h-7 w-7 animate-spin text-brand-mint" />
            <p className="text-xs font-extrabold">
              Memuat dokumen {category}...
            </p>
          </div>
        )}

        {/* Pelindung pojok kanan atas untuk menutup tombol pop-out Google Drive */}
        <div
          aria-hidden="true"
          title="Dokumen hanya dapat dibaca langsung di website PD IPM Pemalang"
          className="absolute top-0 right-0 z-20 h-16 w-20 cursor-default bg-transparent"
        />

        <iframe
          src={previewUrl}
          title={`Pembaca PDF - ${title}`}
          onLoad={() => setIsLoaded(true)}
          allow="autoplay"
          referrerPolicy="no-referrer"
          className="h-full w-full border-0"
        />
      </div>

      {/* Catatan Bawah */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 bg-[#06263a] px-4 py-2.5 text-[11px] font-bold text-sky-200">
        <span>
          Dokumen ini disediakan untuk dibaca langsung di Perpustakaan Digital PD IPM Pemalang (tanpa fitur unduh).
        </span>
        <span className="text-brand-mint">Bidang PIP • #PelajarHarmoni</span>
      </div>
    </div>
  );
}
