"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Users } from "lucide-react";
import { CardAccentTheme } from "@/features/profile/data/structure-mock";
import { useCard3DPhysics } from "@/features/profile/hooks/useCard3DPhysics";

interface StructurePosterCardProps {
  backdropText: string;
  bottomLabel: string;
  subLabel?: string;
  orderBadge?: string;
  photoPath: string;
  accent: CardAccentTheme;
  ornament?: "ketum" | "sekum" | "bendahara" | "bidang";
  size?: "hero" | "normal" | "default" | "modal";
  interactive3D?: boolean;
  onOpenDetail?: () => void;
}

const CARD_THEMES: Record<
  CardAccentTheme,
  {
    bgGradient: string;
    offsetShadow: string;
    backdropGradient: string;
    plusBtn: string;
    badgeBg: string;
  }
> = {
  blue: {
    bgGradient: "from-[#0c4a6e] via-[#0369a1] to-[#0284c7]",
    offsetShadow: "from-brand-mint to-brand-sky",
    backdropGradient: "from-brand-mint via-sky-200 to-white",
    plusBtn: "bg-brand-mint text-[#0c4a6e]",
    badgeBg: "bg-brand-mint text-[#0c4a6e]",
  },
  sky: {
    bgGradient: "from-[#0369a1] via-[#0284c7] to-[#38bdf8]",
    offsetShadow: "from-brand-sky to-brand-mint",
    backdropGradient: "from-white via-sky-100 to-brand-mint",
    plusBtn: "bg-brand-mint text-[#0c4a6e]",
    badgeBg: "bg-white text-[#0c4a6e]",
  },
  mint: {
    bgGradient: "from-[#065f46] via-[#0284c7] to-[#0ea5e9]",
    offsetShadow: "from-brand-sky to-brand-mint",
    backdropGradient: "from-brand-mint via-emerald-200 to-white",
    plusBtn: "bg-brand-mint text-[#0c4a6e]",
    badgeBg: "bg-brand-mint text-[#0c4a6e]",
  },
};

/**
 * Menghitung ukuran font otomatis (unit cqw) berdasarkan panjang kata
 * agar seluruh huruf tampil 100% utuh dari ujung kiri ke kanan tanpa terpotong.
 */
function getResponsiveBackdropSize(word: string): string {
  const len = word.trim().length;
  if (len <= 2) return "text-[34cqw]"; // TI, LH
  if (len === 3) return "text-[29cqw]"; // KDI, PIP
  if (len === 4) return "text-[24cqw]"; // ASBO
  if (len <= 6) return "text-[19.5cqw]"; // KETUM
  if (len <= 9) return "text-[12.6cqw]"; // BENDAHARA
  return "text-[11.4cqw]"; // ORGANISASI, PERKADERAN, SEKRETARIS
}

export function StructurePosterCard({
  backdropText,
  bottomLabel,
  subLabel,
  orderBadge,
  photoPath,
  accent,
  ornament = "bidang",
  size = "normal",
  interactive3D = true,
  onOpenDetail,
}: StructurePosterCardProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [photoPath]);

  const theme = CARD_THEMES[accent] ?? CARD_THEMES.blue;
  const isGridCard = size === "normal" || size === "default";

  const {
    cardRef,
    isHovered,
    rotateX,
    rotateY,
    bgX,
    bgY,
    textX,
    textY,
    subjectX,
    subjectY,
    foregroundX,
    foregroundY,
    glareBackground,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
  } = useCard3DPhysics(interactive3D);

  const backdropSizeClass = getResponsiveBackdropSize(backdropText);
  const fileNameOnly = photoPath?.split("/").pop() || "foto.png";

  const widthClass =
    size === "modal"
      ? "w-full max-w-[270px]"
      : size === "hero"
      ? "w-full max-w-[250px] sm:max-w-[330px]"
      : "w-full max-w-[340px]";

  return (
    <div style={{ perspective: 1100 }} className={`select-none ${widthClass}`}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={onOpenDetail}
        role={onOpenDetail ? "button" : undefined}
        tabIndex={onOpenDetail ? 0 : undefined}
        onKeyDown={(e) => {
          if (onOpenDetail && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onOpenDetail();
          }
        }}
        aria-label={onOpenDetail ? `Lihat detail ${bottomLabel}` : bottomLabel}
        style={{
          rotateX: interactive3D ? rotateX : 0,
          rotateY: interactive3D ? rotateY : 0,
          transformStyle: "preserve-3d",
        }}
        whileTap={onOpenDetail ? { scale: 0.97 } : undefined}
        className={`group relative ${onOpenDetail ? "cursor-pointer" : ""}`}
      >
        {/* Bayangan Offset 2D di Belakang Kartu */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 border-2 border-[#0c4a6e] bg-gradient-to-br transition-transform duration-300 group-hover:translate-x-4 group-hover:translate-y-4 ${
            theme.offsetShadow
          } ${
            isGridCard
              ? "translate-x-1.5 translate-y-1.5 rounded-[22px] sm:translate-x-2.5 sm:translate-y-2.5 sm:rounded-[30px]"
              : "translate-x-2 translate-y-2 rounded-[26px] sm:translate-x-2.5 sm:translate-y-2.5 sm:rounded-[30px]"
          }`}
        />

        {/* Bingkai Utama Kartu Poster 3D (@container mengaktifkan kalkulasi lebar cqw) */}
        <div
          style={{ transformStyle: "preserve-3d" }}
          className={`@container relative overflow-hidden border-white bg-gradient-to-b shadow-[0_22px_45px_-15px_rgba(12,74,110,0.45)] ring-2 ring-[#0c4a6e]/20 ${
            theme.bgGradient
          } ${
            isGridCard
              ? "rounded-[22px] border-[4px] sm:rounded-[30px] sm:border-[6px]"
              : "rounded-[26px] border-[5px] sm:rounded-[30px] sm:border-[6px]"
          }`}
        >
          <div
            style={{ transformStyle: "preserve-3d" }}
            className="relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden"
          >
            {/* =========================================================
                LAPISAN 1 (Z: 0px) — ORNAMEN GARIS GRAFIS PARALLAX
               ========================================================= */}
            <motion.div
              aria-hidden="true"
              style={{
                x: interactive3D ? bgX : 0,
                y: interactive3D ? bgY : 0,
                transform: "translateZ(0px)",
              }}
              className="pointer-events-none absolute -inset-3 opacity-25"
            >
              <svg className="h-full w-full" viewBox="0 0 360 450" fill="none">
                {ornament === "sekum" ? (
                  <>
                    <rect
                      x="24"
                      y="190"
                      width="90"
                      height="115"
                      rx="12"
                      stroke="#bae6fd"
                      strokeWidth="2"
                    />
                    <line
                      x1="42"
                      y1="215"
                      x2="96"
                      y2="215"
                      stroke="#4ade80"
                      strokeWidth="2.5"
                    />
                    <line
                      x1="42"
                      y1="238"
                      x2="96"
                      y2="238"
                      stroke="#bae6fd"
                      strokeWidth="2"
                    />
                    <line
                      x1="42"
                      y1="261"
                      x2="78"
                      y2="261"
                      stroke="#bae6fd"
                      strokeWidth="2"
                    />
                    <rect
                      x="255"
                      y="185"
                      width="76"
                      height="54"
                      rx="10"
                      transform="rotate(-12 255 185)"
                      stroke="#4ade80"
                      strokeWidth="2"
                    />
                    <path
                      d="M258 192 L296 212 L328 176"
                      stroke="#4ade80"
                      strokeWidth="2"
                    />
                  </>
                ) : ornament === "bendahara" ? (
                  <>
                    <circle
                      cx="72"
                      cy="225"
                      r="44"
                      stroke="#4ade80"
                      strokeWidth="2"
                    />
                    <text
                      x="58"
                      y="242"
                      fill="#4ade80"
                      fontSize="48"
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      $
                    </text>
                    <rect
                      x="240"
                      y="210"
                      width="95"
                      height="65"
                      rx="10"
                      transform="rotate(14 240 210)"
                      stroke="#bae6fd"
                      strokeWidth="2"
                    />
                  </>
                ) : (
                  <>
                    <path
                      d="M225 -10 L370 135 M265 -10 L370 95 M315 -10 L215 145"
                      stroke="#bae6fd"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M-10 250 L45 160 L102 225 L155 165"
                      stroke="#4ade80"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="54"
                      cy="312"
                      r="14"
                      stroke="#4ade80"
                      strokeWidth="2"
                    />
                    <circle
                      cx="90"
                      cy="320"
                      r="10"
                      stroke="#bae6fd"
                      strokeWidth="1.8"
                    />
                  </>
                )}
              </svg>
            </motion.div>

            {/* Badge Nomor Urut Bidang / Jabatan di Pojok Atas */}
            <div
              className={`relative z-20 flex items-center justify-between ${
                isGridCard ? "px-2.5 pt-2.5 sm:px-4 sm:pt-3.5" : "px-4 pt-3.5"
              }`}
            >
              {orderBadge ? (
                <span
                  className={`rounded-full border-[#0c4a6e] font-black shadow-[2px_2px_0px_#0c4a6e] ${
                    theme.badgeBg
                  } ${
                    isGridCard
                      ? "border px-2 py-0.5 text-[9px] sm:border-2 sm:px-3 sm:text-[11px]"
                      : "border-2 px-3 py-0.5 text-[11px]"
                  }`}
                >
                  BIDANG {orderBadge}
                </span>
              ) : (
                <span
                  className={`rounded-full border-[#0c4a6e] font-black uppercase tracking-wider shadow-[2px_2px_0px_#0c4a6e] ${
                    theme.badgeBg
                  } ${
                    isGridCard
                      ? "border px-2 py-0.5 text-[8px] sm:border-2 sm:px-3 sm:text-[10px]"
                      : "border-2 px-3 py-0.5 text-[10px]"
                  }`}
                >
                  PD IPM PEMALANG
                </span>
              )}
            </div>

            {/* =========================================================
                LAPISAN 2 (Z: 24px) — TEKS RAKSASA UTUH 100% (ANTI-POTONG)
               ========================================================= */}
            <motion.div
              aria-hidden="true"
              style={{
                x: interactive3D ? textX : 0,
                y: interactive3D ? textY : 0,
                transform: "translateZ(24px)",
              }}
              className={`pointer-events-none absolute inset-x-0 z-10 flex items-start justify-center px-2 text-center ${
                isGridCard ? "top-8 sm:top-11" : "top-10 sm:top-11"
              }`}
            >
              <span
                className={`inline-block origin-top scale-y-[1.35] whitespace-nowrap bg-gradient-to-b bg-clip-text py-1 font-black uppercase leading-none tracking-tight text-transparent opacity-95 ${theme.backdropGradient} ${backdropSizeClass}`}
              >
                {backdropText}
              </span>
            </motion.div>

            {/* =========================================================
                LAPISAN 3 (Z: 52px) — FOTO PENGURUS PNG MELAYANG DI DEPAN
               ========================================================= */}
            <motion.div
              style={{
                x: interactive3D ? subjectX : 0,
                y: interactive3D ? subjectY : 0,
                transform: "translateZ(52px)",
              }}
              className="relative z-20 mt-auto flex h-[84%] w-full items-end justify-center"
            >
              {photoPath && !imgError ? (
                <img
                  src={photoPath}
                  alt={bottomLabel}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-contain object-bottom drop-shadow-[0_18px_24px_rgba(2,6,23,0.5)] transition-transform duration-300 group-hover:scale-[1.04]"
                />
              ) : (
                <div
                  className={`flex h-full w-full flex-col items-center justify-end text-center text-white ${
                    isGridCard ? "pb-13 sm:pb-20" : "pb-16 sm:pb-20"
                  }`}
                >
                  <div
                    className={`flex items-center justify-center rounded-full border-2 border-white/60 bg-[#0c4a6e]/65 shadow-[0_14px_28px_rgba(0,0,0,0.35)] backdrop-blur-md transition-transform duration-300 group-hover:scale-105 ${
                      isGridCard ? "h-14 w-14 sm:h-24 sm:w-24" : "h-20 w-20 sm:h-24 sm:w-24"
                    }`}
                  >
                    <Users
                      className={`text-brand-mint ${
                        isGridCard ? "h-6 w-6 sm:h-10 sm:w-10" : "h-9 w-9 sm:h-10 sm:w-10"
                      }`}
                    />
                  </div>
                  <span
                    className={`mt-2 max-w-[85%] truncate rounded-full border border-white/25 bg-[#0c4a6e]/80 font-bold text-sky-100 backdrop-blur-xs ${
                      isGridCard
                        ? "px-2 py-0.5 text-[8px] sm:mt-2.5 sm:px-3 sm:text-[10px]"
                        : "mt-2.5 px-3 py-0.5 text-[10px]"
                    }`}
                  >
                    {fileNameOnly}
                  </span>
                </div>
              )}
            </motion.div>

            {/* =========================================================
                LAPISAN 4 (Z: 72px) — KAPSUL NAMA & TOMBOL '+' POP-UP
               ========================================================= */}
            {onOpenDetail && (
              <motion.div
                style={{
                  x: interactive3D ? foregroundX : 0,
                  y: interactive3D ? foregroundY : 0,
                  transform: "translateZ(72px)",
                }}
                className={`absolute z-30 flex items-center justify-between rounded-full border border-white/50 bg-[#082f49]/85 text-white shadow-[0_10px_24px_rgba(0,0,0,0.4)] backdrop-blur-md ${
                  isGridCard
                    ? "inset-x-2 bottom-2 gap-1.5 py-1.5 pr-1.5 pl-3 sm:inset-x-3 sm:bottom-3 sm:gap-2 sm:py-2 sm:pr-2 sm:pl-4"
                    : "inset-x-3 bottom-3 gap-2 py-2 pr-2 pl-4"
                }`}
              >
                <div className="min-w-0 flex-1 text-left">
                  <p
                    className={`truncate font-black uppercase tracking-wide text-white ${
                      isGridCard
                        ? "text-[10px] sm:text-[13px]"
                        : "text-xs sm:text-[13px]"
                    }`}
                  >
                    {bottomLabel}
                  </p>
                  {subLabel && (
                    <p
                      className={`truncate font-bold text-brand-mint ${
                        isGridCard ? "text-[8.5px] sm:text-[10px]" : "text-[10px]"
                      }`}
                    >
                      {subLabel}
                    </p>
                  )}
                </div>

                <span
                  className={`flex shrink-0 items-center justify-center rounded-full border-2 border-[#0c4a6e] font-black shadow-[2px_2px_0px_#0c4a6e] transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110 ${
                    theme.plusBtn
                  } ${
                    isGridCard ? "h-6 w-6 sm:h-8 sm:w-8" : "h-8 w-8"
                  }`}
                >
                  <Plus
                    className={`stroke-[3] ${
                      isGridCard ? "h-3 w-3 sm:h-4 sm:w-4" : "h-4 w-4"
                    }`}
                  />
                </span>
              </motion.div>
            )}

            {/* =========================================================
                LAPISAN KILAUAN CAHAYA DINAMIS (SPECULAR GLARE)
               ========================================================= */}
            {interactive3D && (
              <motion.div
                aria-hidden="true"
                style={{
                  background: glareBackground,
                  opacity: isHovered ? 1 : 0,
                }}
                className="pointer-events-none absolute inset-0 z-40 transition-opacity duration-300"
              />
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}