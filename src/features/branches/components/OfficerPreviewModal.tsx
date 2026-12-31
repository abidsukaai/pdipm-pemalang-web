"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Building2, Calendar, Award } from "lucide-react";
import {
  getBranchInitials,
  OfficerProfile,
} from "@/features/branches/data/branches-mock";

export interface SelectedOfficerPreview {
  officer: OfficerProfile;
  organizationName: string;
  levelLabel: "Pimpinan Cabang" | "Pimpinan Ranting";
  period?: string;
}

interface OfficerPreviewModalProps {
  selected: SelectedOfficerPreview | null;
  onClose: () => void;
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 26,
};

export function OfficerPreviewModal({
  selected,
  onClose,
}: OfficerPreviewModalProps) {
  const [imgErr, setImgErr] = useState(false);

  // Reset error gambar saat berpindah pengurus yang diklik
  useEffect(() => {
    setImgErr(false);
  }, [selected?.officer.photoPath, selected?.officer.name]);

  const roleBadgeClass =
    selected?.officer.role === "Ketua"
      ? "bg-[#0c4a6e] text-brand-mint"
      : selected?.officer.role === "Sekretaris"
      ? "bg-brand-sky text-[#0c4a6e]"
      : "bg-brand-mint text-[#0c4a6e]";

  return (
    <AnimatePresence>
      {selected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={SPRING}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm overflow-hidden rounded-[30px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
          >
            {/* Tombol Tutup */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup profil pengurus"
              className="absolute top-3.5 right-3.5 z-20 cursor-pointer rounded-full border-2 border-[#0c4a6e] bg-brand-mint p-2 text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] transition-transform hover:scale-110"
            >
              <X className="h-4 w-4 stroke-[3]" />
            </button>

            {/* Area Foto Potret Besar (Wajah Terlihat Jelas) */}
            <div className="relative aspect-[3/4] w-full overflow-hidden border-b-[3px] border-[#0c4a6e] bg-gradient-to-br from-[#0c4a6e] via-[#0369a1] to-[#38bdf8]">
              {selected.officer.photoPath && !imgErr ? (
                <img
                  src={selected.officer.photoPath}
                  alt={`${selected.officer.role} - ${selected.officer.name}`}
                  onError={() => setImgErr(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
                  <div className="flex h-28 w-28 items-center justify-center rounded-full border-[3px] border-[#0c4a6e] bg-white text-4xl font-black text-[#0c4a6e] shadow-[5px_5px_0px_#0c4a6e]">
                    {getBranchInitials(selected.officer.name)}
                  </div>
                  <p className="mt-4 rounded-full border border-white/30 bg-[#082f49]/70 px-3.5 py-1 text-[11px] font-bold text-sky-100 backdrop-blur-xs">
                    Foto belum diunggah oleh Admin
                  </p>
                </div>
              )}

              {/* Label Tingkat Organisasi di Pojok Kiri Atas */}
              <span className="absolute top-3.5 left-3.5 rounded-full border-2 border-[#0c4a6e] bg-white/95 px-3 py-1 text-[11px] font-black text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e]">
                {selected.levelLabel}
              </span>
            </div>

            {/* Info Identitas Pengurus */}
            <div className="space-y-3 p-5 text-center">
              <div className="flex justify-center">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] px-3.5 py-1 text-xs font-black uppercase ${roleBadgeClass}`}
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>{selected.officer.role} Umum</span>
                </span>
              </div>

              <h3 className="text-xl font-black leading-snug text-[#0c4a6e]">
                {selected.officer.name}
              </h3>

              <div className="space-y-1.5 rounded-2xl border-2 border-sky-100 bg-brand-ice/80 p-3 text-xs font-bold text-slate-700">
                <div className="flex items-center justify-center gap-1.5 text-[#0c4a6e]">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-brand-blue" />
                  <span className="truncate font-extrabold">
                    {selected.organizationName}
                  </span>
                </div>
                {selected.period && (
                  <div className="flex items-center justify-center gap-1.5 text-slate-600">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{selected.period}</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
