"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import {
  isValidSupabasePdfUrl,
  LibraryCategory,
  toGoogleDrivePreviewUrl,
} from "@/features/library/data/library-mock";

interface LibraryPdfReaderProps {
  title: string;
  category: LibraryCategory;
  pdfUrl?: string;
  driveUrl?: string;
  pagesLabel?: string;
  year?: string;
}

type SupabaseViewerMode = "native" | "gview";

export function LibraryPdfReader({
  title,
  category,
  pdfUrl,
  driveUrl,
  pagesLabel,
  year,
}: LibraryPdfReaderProps) {
  const validSupabasePdf = isValidSupabasePdfUrl(pdfUrl) ? pdfUrl!.trim() : null;
  const drivePreviewUrl = toGoogleDrivePreviewUrl(driveUrl);

  const [isLoaded, setIsLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewerMode, setViewerMode] = useState<SupabaseViewerMode>("native");

  // Pada layar HP/tablet (Android Chrome / iOS Safari), otomatis pakai Google Docs Embedded Viewer
  // agar PDF Supabase langsung terbaca di halaman tanpa memicu download otomatis.
  useEffect(() => {
    if (!validSupabasePdf) return;
    const isSmallOrTouch =
      window.matchMedia("(max-width: 768px)").matches ||
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isSmallOrTouch) {
      setViewerMode("gview");
    }
  }, [validSupabasePdf]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const activeSource: {
    kind: "supabase" | "drive";
    iframeSrc: string;
    label: string;
    needsPopoutShield: boolean;
  } | null = validSupabasePdf
    ? viewerMode === "gview"
      ? {
          kind: "supabase",
          iframeSrc: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(
            validSupabasePdf
          )}`,
          label: "Supabase PDF • Mode HP",
          needsPopoutShield: true,
        }
      : {
          kind: "supabase",
          iframeSrc: `${validSupabasePdf}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`,
          label: "Supabase PDF • Langsung",
          needsPopoutShield: false,
        }
    : drivePreviewUrl
    ? {
        kind: "drive",
        iframeSrc: drivePreviewUrl,
        label: "Google Drive • Baca Saja",
        needsPopoutShield: true,
      }
    : null;

  if (!activeSource) {
    return (
      <div className="rounded-3xl border-2 border-amber-400 bg-amber-50 p-6 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-600" />
        <p className="mt-2 text-sm font-black text-amber-900">
          Pratinjau PDF belum tersedia
        </p>
        <p className="mt-1 text-xs font-semibold text-amber-800">
          File PDF atau tautan Google Drive untuk dokumen ini belum tersedia atau belum valid.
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
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-mint px-3 py-1 text-[11px] font-black text-[#0c4a6e]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{category}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-extrabold text-sky-100">
            <Lock className="h-3 w-3 text-brand-mint" />
            <span>Mode Baca Saja</span>
          </span>
          {(pagesLabel || year) && (
            <span className="hidden truncate text-xs font-bold text-sky-200 md:inline">
              {[pagesLabel, year].filter(Boolean).join(" • ")}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {validSupabasePdf && (
            <button
              type="button"
              onClick={() => {
                setIsLoaded(false);
                setViewerMode((prev) =>
                  prev === "native" ? "gview" : "native"
                );
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-[11px] font-black text-sky-100 transition-colors hover:bg-white/20"
              title="Ganti mesin pembaca PDF jika dokumen tidak tampil"
            >
              <RefreshCw className="h-3 w-3" />
              <span className="hidden sm:inline">
                {viewerMode === "native"
                  ? "Mode Kompatibel"
                  : "Mode Langsung"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-black text-white transition-colors hover:bg-white/25"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Layar Penuh</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Area Iframe Pembaca PDF */}
      <div
        className={`relative w-full bg-slate-900 select-none ${
          isFullscreen ? "flex-1" : "h-[74vh] min-h-[520px] sm:h-[80vh]"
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

        {/* Pelindung pojok kanan atas untuk menutup tombol pop-out viewer Google */}
        {activeSource.needsPopoutShield && (
          <div
            aria-hidden="true"
            title="Dokumen hanya dapat dibaca langsung di website PD IPM Pemalang"
            className="absolute top-0 right-0 z-20 h-16 w-20 cursor-default bg-transparent"
          />
        )}

        <iframe
          key={activeSource.iframeSrc}
          src={activeSource.iframeSrc}
          title={`Pembaca PDF - ${title}`}
          onLoad={() => setIsLoaded(true)}
          allow="autoplay"
          referrerPolicy="no-referrer"
          className="h-full w-full border-0 bg-white"
        />
      </div>

      {/* Catatan Bawah */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 bg-[#06263a] px-4 py-2.5 text-[11px] font-bold text-sky-200">
        <span>
          Dokumen disajikan untuk dibaca langsung di Perpustakaan Digital PD IPM Pemalang (tanpa tombol unduh).
        </span>
        <span className="text-brand-mint">{activeSource.label}</span>
      </div>
    </div>
  );
}
