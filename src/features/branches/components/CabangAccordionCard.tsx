"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Minus,
  MapPin,
  MessageCircle,
  FileText,
  Eye,
  ArrowRight,
  Building2,
  School,
  Home,
  ZoomIn,
} from "lucide-react";
import {
  CabangItem,
  getBranchInitials,
  OfficerProfile,
  RantingItem,
} from "@/features/branches/data/branches-mock";

interface CabangAccordionCardProps {
  cabang: CabangItem;
  visibleRantings: RantingItem[];
  isExpanded: boolean;
  onToggle: () => void;
  onSelectRanting: (ranting: RantingItem, parentCabang: CabangItem) => void;
  onSelectOfficer: (officer: OfficerProfile, parentCabang: CabangItem) => void;
  onPreviewSk: (cabang: CabangItem) => void;
}

const SPRING = {
  type: "spring" as const,
  stiffness: 400,
  damping: 26,
};

function OfficerCard({
  officer,
  onClick,
}: {
  officer: OfficerProfile;
  onClick: () => void;
}) {
  const [imgErr, setImgErr] = useState(false);

  const avatarGradient =
    officer.role === "Ketua"
      ? "from-[#0c4a6e] via-[#0369a1] to-[#0284c7]"
      : officer.role === "Sekretaris"
      ? "from-[#0284c7] via-[#38bdf8] to-[#0ea5e9]"
      : "from-[#065f46] via-[#0284c7] to-[#4ade80]";

  const roleBadgeStyle =
    officer.role === "Ketua"
      ? "bg-[#0c4a6e] text-brand-mint"
      : officer.role === "Sekretaris"
      ? "bg-brand-sky-light text-[#0c4a6e]"
      : "bg-brand-mint-light text-emerald-900";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4, scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={SPRING}
      className="group flex cursor-pointer flex-col items-center text-center focus:outline-none"
    >
      {/* Bingkai Foto 3:4 atau Avatar Inisial (Klik -> Pop-Up) */}
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden rounded-2xl border-2 border-[#0c4a6e] bg-gradient-to-br shadow-[3px_3px_0px_#0c4a6e] transition-shadow group-hover:shadow-[5px_5px_0px_#0c4a6e] ${avatarGradient}`}
      >
        {officer.photoPath && !imgErr ? (
          <img
            src={officer.photoPath}
            alt={`${officer.role} - ${officer.name}`}
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#0c4a6e] bg-white text-xl font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:h-18 sm:w-18">
              {getBranchInitials(officer.name)}
            </div>
          </div>
        )}

        {/* Ikon Zoom Halus saat Hover */}
        <span className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#0c4a6e] bg-brand-mint/95 text-[#0c4a6e] opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100">
          <ZoomIn className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* Nama & Jabatan */}
      <p className="mt-2.5 line-clamp-2 text-xs font-black leading-snug text-[#0c4a6e] group-hover:text-brand-blue sm:text-sm">
        {officer.name}
      </p>
      <span
        className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${roleBadgeStyle}`}
      >
        {officer.role}
      </span>
    </motion.button>
  );
}

export function CabangAccordionCard({
  cabang,
  visibleRantings,
  isExpanded,
  onToggle,
  onSelectRanting,
  onSelectOfficer,
  onPreviewSk,
}: CabangAccordionCardProps) {
  const ketuaName =
    cabang.bph.find((o) => o.role === "Ketua")?.name || "Ketua PC IPM";

  const handleOpenWhatsApp = () => {
    const text = `Assalamu'alaikum, saya ingin terhubung dengan ${cabang.name} (via Portal Resmi PD IPM Pemalang).`;
    window.open(
      `https://wa.me/${cabang.whatsapp}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <motion.article
      layout
      className={`overflow-hidden rounded-[28px] border-[3px] border-[#0c4a6e] bg-white transition-shadow ${
        isExpanded
          ? "shadow-[8px_8px_0px_#0c4a6e]"
          : "shadow-[5px_5px_0px_#0c4a6e] hover:shadow-[7px_7px_0px_#0c4a6e]"
      }`}
    >
      {/* =========================================================
          HEADER ACCORDION PC
         ========================================================= */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className={`flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors sm:px-6 sm:py-5 ${
          isExpanded
            ? "bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#0284c7] text-white"
            : "bg-white text-[#0c4a6e] hover:bg-brand-ice/70"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] sm:h-13 sm:w-13 ${
              isExpanded
                ? "bg-brand-mint text-[#0c4a6e]"
                : "bg-gradient-to-br from-brand-sky-light to-brand-mint-light text-[#0c4a6e]"
            }`}
          >
            <Building2 className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className={`truncate text-base font-black uppercase tracking-tight sm:text-xl ${
                  isExpanded ? "text-white" : "text-[#0c4a6e]"
                }`}
              >
                {cabang.name}
              </h2>
              <span
                className={`hidden rounded-full border px-2.5 py-0.5 text-[10px] font-black sm:inline-block ${
                  isExpanded
                    ? "border-white/30 bg-white/15 text-sky-100"
                    : "border-sky-200 bg-brand-ice text-brand-blue-deep"
                }`}
              >
                {cabang.sub}
              </span>
            </div>
            <p
              className={`mt-0.5 truncate text-xs font-bold sm:text-sm ${
                isExpanded ? "text-sky-100" : "text-slate-600"
              }`}
            >
              Ketua: <span className="font-extrabold">{ketuaName}</span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <span
            className={`rounded-full border-2 border-[#0c4a6e] px-3 py-1 text-xs font-black ${
              isExpanded
                ? "bg-brand-mint text-[#0c4a6e]"
                : "bg-brand-mint-light text-[#0c4a6e]"
            }`}
          >
            {visibleRantings.length} ranting
          </span>

          <motion.span
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={SPRING}
            className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] sm:h-10 sm:w-10 ${
              isExpanded
                ? "bg-brand-mint text-[#0c4a6e]"
                : "bg-brand-ice text-[#0c4a6e]"
            }`}
          >
            {isExpanded ? (
              <Minus className="h-4 w-4 stroke-[3]" />
            ) : (
              <Plus className="h-4 w-4 stroke-[3]" />
            )}
          </motion.span>
        </div>
      </button>

      {/* =========================================================
          ISI ACCORDION 2-KOLOM (RINGKAS: BPH + SEKRETARIAT + WA + LIHAT SK | RANTING)
         ========================================================= */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="pc-body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: "easeInOut" }}
            className="overflow-hidden border-t-[3px] border-[#0c4a6e]"
          >
            <div className="grid grid-cols-1 gap-8 p-5 sm:p-7 lg:grid-cols-12 lg:gap-8">
              {/* === KOLOM KIRI (7 KOLOM): BPH, SEKRETARIAT, WA, LIHAT SK === */}
              <div className="space-y-6 lg:col-span-7">
                {/* 1. BADAN PENGURUS HARIAN (KLIK FOTO -> POP-UP PROFIL) */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black uppercase tracking-wider text-[#0c4a6e]">
                      Badan Pengurus Harian
                    </h3>
                    <span className="text-[11px] font-extrabold text-brand-blue">
                      Klik foto untuk detail
                    </span>
                  </div>
                  <div className="mt-3.5 grid grid-cols-3 gap-3 sm:gap-4">
                    {cabang.bph.map((officer) => (
                      <OfficerCard
                        key={`${cabang.id}-${officer.role}`}
                        officer={officer}
                        onClick={() => onSelectOfficer(officer, cabang)}
                      />
                    ))}
                  </div>
                </div>

                {/* 2. SEKRETARIAT */}
                <div className="rounded-2xl border-2 border-sky-200 bg-brand-ice/80 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-brand-blue-deep">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Sekretariat</span>
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#0c4a6e]">
                    {cabang.sekretariat}
                  </p>
                </div>

                {/* 3. TOMBOL CHAT LEWAT WHATSAPP */}
                <div>
                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING}
                    onClick={handleOpenWhatsApp}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat lewat WhatsApp</span>
                  </motion.button>
                </div>

                {/* 4. SK KEPENGURUSAN (HANYA TOMBOL LIHAT SK) */}
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#0c4a6e]">
                    SK Kepengurusan
                  </h3>
                  <div className="mt-2.5 flex flex-col gap-3.5 rounded-2xl border-2 border-sky-200 bg-gradient-to-r from-brand-ice to-brand-mint-light/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-2.5">
                      <FileText className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                      <div>
                        <p className="text-sm font-black text-[#0c4a6e]">
                          {cabang.skNumber}
                        </p>
                        <p className="text-xs font-bold text-slate-600">
                          {cabang.skPeriod}
                        </p>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => onPreviewSk(cabang)}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-4 py-2 text-xs font-black text-white shadow-[2px_2px_0px_#0c4a6e]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Lihat SK</span>
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* === KOLOM KANAN (5 KOLOM): DAFTAR RANTING BINAAN === */}
              <div className="lg:col-span-5 lg:border-l-2 lg:border-dashed lg:border-sky-200 lg:pl-7">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-wider text-[#0c4a6e]">
                    Ranting ({visibleRantings.length})
                  </h3>
                  <span className="text-[11px] font-extrabold text-brand-blue">
                    Klik untuk pengurus umum
                  </span>
                </div>

                {visibleRantings.length === 0 ? (
                  <div className="mt-3.5 rounded-2xl border-2 border-dashed border-sky-200 bg-brand-ice/50 p-5 text-center text-xs font-bold text-slate-500">
                    Tidak ada ranting yang cocok dengan filter jenis saat ini.
                  </div>
                ) : (
                  <div className="mt-3.5 space-y-3">
                    {visibleRantings.map((ranting) => {
                      const isSchool = ranting.baseType === "Sekolah";
                      return (
                        <motion.div
                          key={ranting.id}
                          whileHover={{ y: -3, scale: 1.01 }}
                          transition={SPRING}
                          onClick={() => onSelectRanting(ranting, cabang)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onSelectRanting(ranting, cabang);
                            }
                          }}
                          className="group cursor-pointer rounded-2xl border-2 border-sky-200 bg-gradient-to-br from-white to-brand-ice/70 p-4 transition-all hover:border-[#0c4a6e] hover:shadow-[4px_4px_0px_#0c4a6e]"
                        >
                          <p className="text-sm font-black leading-snug text-[#0c4a6e] group-hover:text-brand-blue">
                            {ranting.name}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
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

                            <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3 py-1 text-[11px] font-black text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] transition-transform group-hover:translate-x-0.5">
                              <span>Lihat detail</span>
                              <ArrowRight className="h-3 w-3" />
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}