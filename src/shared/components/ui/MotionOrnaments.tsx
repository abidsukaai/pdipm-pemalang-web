"use client";

import { useId } from "react";
import { motion } from "framer-motion";

interface AsteriskProps {
  className?: string;
  variant?: "gradient" | "solid-blue" | "solid-mint" | "white";
  reverse?: boolean;
  speed?: "slow" | "normal";
}

/**
 * Elemen Bintang 8 Sisi Tebal (sesuai aset lampiran)
 * Mendukung versi gradien biru muda -> hijau muda & versi biru solid
 */
export function AsteriskOrnament({
  className = "h-16 w-16",
  variant = "gradient",
  reverse = false,
  speed = "normal",
}: AsteriskProps) {
  const gradientId = useId();

  const getFill = () => {
    if (variant === "gradient") return `url(#${gradientId})`;
    if (variant === "solid-blue") return "#00a2ff";
    if (variant === "solid-mint") return "#4ade80";
    return "#ffffff";
  };

  const animClass = reverse
    ? "animate-spin-gear-reverse"
    : speed === "slow"
    ? "animate-spin-starburst"
    : "animate-spin-gear";

  const fillValue = getFill();

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={`${animClass} ${className}`}
    >
      {variant === "gradient" && (
        <defs>
          <linearGradient
            id={gradientId}
            x1="0%"
            y1="15%"
            x2="100%"
            y2="85%"
          >
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="48%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>
        </defs>
      )}

      {/* 4 balok tebal simetris membentuk 8 lengan bintang identik */}
      <g fill={fillValue}>
        <rect
          x="39.5"
          y="3"
          width="21"
          height="94"
          transform="rotate(22.5 50 50)"
        />
        <rect
          x="39.5"
          y="3"
          width="21"
          height="94"
          transform="rotate(67.5 50 50)"
        />
        <rect
          x="39.5"
          y="3"
          width="21"
          height="94"
          transform="rotate(112.5 50 50)"
        />
        <rect
          x="39.5"
          y="3"
          width="21"
          height="94"
          transform="rotate(157.5 50 50)"
        />
      </g>
    </svg>
  );
}

const MARQUEE_ITEMS = [
  { label: "Bidang Organisasi", dot: "bg-brand-mint" },
  { label: "Bidang Perkaderan", dot: "bg-brand-sky" },
  { label: "Bidang KDI", dot: "bg-brand-mint" },
  { label: "Bidang PIP", dot: "bg-brand-sky" },
  { label: "Bidang ASBO", dot: "bg-brand-mint" },
  { label: "Bidang PKK", dot: "bg-brand-sky" },
  { label: "Bidang TI", dot: "bg-brand-mint" },
  { label: "Bidang LH", dot: "bg-brand-sky" },
  { label: "#PelajarHarmoni", dot: "bg-white" },
];

/** Pita Berjalan Halus 8 Bidang PD IPM Pemalang */
export function BidangMarquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="relative w-full overflow-hidden border-y-[3px] border-[#0c4a6e] bg-gradient-to-r from-[#e0f2fe] via-[#f0f9ff] to-[#dcfce7] py-3.5 shadow-xs">
      <div className="animate-marquee flex items-center gap-4">
        {doubled.map((item, index) => (
          <motion.div
            key={`${item.label}-${index}`}
            whileHover={{ y: -2, scale: 1.05 }}
            className="flex shrink-0 items-center gap-2.5 rounded-full border-2 border-[#0c4a6e] bg-white px-4 py-1.5 text-xs font-extrabold text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full border border-[#0c4a6e] ${item.dot}`}
            />
            <span>{item.label}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}