"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MapPin,
  School,
  Home,
  MessageCircle,
  Users,
  Calendar,
  ZoomIn,
} from "lucide-react";
import {
  CabangItem,
  getBranchInitials,
  OfficerProfile,
  RantingItem,
} from "@/features/branches/data/branches-mock";

interface RantingDetailModalProps {
  selected: { ranting: RantingItem; parentCabang: CabangItem } | null;
  onClose: () => void;
  onSelectOfficer: (officer: OfficerProfile, ranting: RantingItem) => void;
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 25,
};

function RantingOfficerCard({
  officer,
  onClick,
}: {
  officer: OfficerProfile;
  onClick: () => void;
}) {
  const [imgErr, setImgErr] = useState(false);

  const photoBg =
    officer.role === "Ketua"
      ? "from-[#0c4a6e] via-[#0369a1] to-[#0284c7]"
      : officer.role === "Sekretaris"
      ? "from-[#0284c7] via-[#38bdf8] to-[#0ea5e9]"
      : "from-[#065f46] via-[#0284c7] to-[#4ade80]";

  const badgeClass =
    officer.role === "Ketua"
      ? "bg-[#0c4a6e] text-brand-mint"
      : officer.role === "Sekretaris"
      ? "bg-brand-sky text-[#0c4a6e]"
      : "bg-brand-mint text-[#0c4a6e]";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={SPRING}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 border-[#0c4a6e] bg-white text-center shadow-[4px_4px_0px_#0c4a6e] transition-shadow hover:shadow-[6px_6px_0px_#0c4a6e] focus:outline-none"
    >
      {/* Bingkai Foto Potret Besar 3:4 agar Wajah Jelas Terlihat */}
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden border-b-2 border-[#0c4a6e] bg-gradient-to-br ${photoBg}`}
      >
        {officer.photoPath && !imgErr ? (
          <img
            src={officer.photoPath}
            alt={`${officer.role} - ${officer.name}`}
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#0c4a6e] bg-white text-2xl font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]">
              {getBranchInitials(officer.name)}
            </div>
          </div>
        )}

        {/* Ikon Zoom saat Hover */}
        <span className="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#0c4a6e] bg-brand-mint/95 text-[#0c4a6e] opacity-0 shadow-xs transition-opacity duration-200 group-hover:opacity-100">
          <ZoomIn className="h-4 w-4" />
        </span>
      </div>

      {/* Identitas Pengurus Umum PR */}
      <div className="flex flex-1 flex-col items-center justify-center bg-brand-ice/60 p-3.5">
        <span
          className={`rounded-full px-3 py-0.5 text-[10px] font-black uppercase ${badgeClass}`}
        >
          {officer.role} Umum
        </span>
        <p className="mt-2 text-sm font-black leading-snug text-[#0c4a6e] group-hover:text-brand-blue">
          {officer.name}
        </p>
      </div>
    </motion.button>
  );
}

export function RantingDetailModal({
  selected,
  onClose,
  onSelectOfficer,
}: RantingDetailModalProps) {
  const handleWhatsApp = () => {
    if (!selected?.ranting.whatsapp) return;
    const text = `Assalamu'alaikum, saya ingin menghubungi ${selected.ranting.name} (via Portal Resmi PD IPM Pemalang).`;
    window.open(
      `https://wa.me/${selected.ranting.whatsapp}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <AnimatePresence>
      {selected && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={SPRING}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[30px] border-[3px] border-[#0c4a6e] bg-white shadow-[10px_10px_0px_#0c4a6e]"
          >
            {/* Header Modal Ranting */}
            <div className="bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#0284c7] p-6 text-white">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
                      {selected.ranting.baseType === "Sekolah" ? (
                        <School className="h-3 w-3" />
                      ) : (
                        <Home className="h-3 w-3" />
                      )}
                      <span>Ranting {selected.ranting.baseType}</span>
                    </span>
                    <span className="rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-extrabold text-sky-100">
                      {selected.parentCabang.name}
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-black leading-snug sm:text-2xl">
                    {selected.ranting.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup detail ranting"
                  className="shrink-0 cursor-pointer rounded-full border-2 border-[#0c4a6e] bg-brand-mint p-2 text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] transition-transform hover:scale-110"
                >
                  <X className="h-4 w-4 stroke-[3]" />
                </button>
              </div>
            </div>

            {/* Isi Modal: Pengurus Umum PR dengan Foto Besar */}
            <div className="space-y-5 p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                    <Users className="h-4 w-4 text-brand-blue" />
                    <span>Pengurus Umum Ranting</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold text-brand-blue">
                      Klik foto untuk perbesar
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-ice px-2.5 py-0.5 text-[11px] font-extrabold text-brand-blue-deep">
                      <Calendar className="h-3 w-3" />
                      <span>{selected.ranting.period}</span>
                    </span>
                  </div>
                </div>

                {/* 3 Kartu Potret Besar: Ketua, Sekretaris, Bendahara */}
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {selected.ranting.pengurusUmum.map((officer) => (
                    <RantingOfficerCard
                      key={`${selected.ranting.id}-${officer.role}`}
                      officer={officer}
                      onClick={() => onSelectOfficer(officer, selected.ranting)}
                    />
                  ))}
                </div>
              </div>

              {/* Alamat & Keterangan */}
              <div className="space-y-2.5 rounded-2xl border-2 border-sky-100 bg-brand-ice/70 p-4 text-xs font-bold text-[#0c4a6e] sm:text-sm">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{selected.ranting.address}</span>
                </div>
                {selected.ranting.catatanSingkat && (
                  <p className="border-t border-sky-200/80 pt-2.5 text-xs font-semibold leading-relaxed text-slate-600">
                    {selected.ranting.catatanSingkat}
                  </p>
                )}
              </div>

              {/* Tombol WhatsApp (jika nomor tersedia) */}
              {selected.ranting.whatsapp && (
                <div className="flex justify-end">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleWhatsApp}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] sm:text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Hubungi Pengurus Ranting</span>
                  </motion.button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}