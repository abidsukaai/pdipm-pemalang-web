"use client";

import { useState, useRef, useEffect, ReactNode } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  X as CloseIcon,
} from "lucide-react";

// Fisika pegas realistis (memantul halus, tidak kaku)
const SPRING_BOUNCE = {
  type: "spring" as const,
  stiffness: 420,
  damping: 20,
  mass: 0.7,
};

const POPUP_TRANSITION = {
  type: "spring" as const,
  stiffness: 460,
  damping: 26,
  mass: 0.65,
};

type AccentTone = "mint" | "sky" | "gold";

const ACCENT_STYLES: Record<
  AccentTone,
  {
    glow: string;
    activeBg: string;
    activeIcon: string;
    pillBg: string;
    buttonBg: string;
  }
> = {
  mint: {
    glow: "0 12px 28px -4px rgba(74, 222, 128, 0.65)",
    activeBg: "bg-brand-mint/25 border-brand-mint/90",
    activeIcon: "text-brand-mint",
    pillBg: "bg-brand-mint text-slate-950",
    buttonBg: "bg-brand-mint text-slate-950 hover:brightness-105",
  },
  sky: {
    glow: "0 12px 28px -4px rgba(56, 189, 248, 0.7)",
    activeBg: "bg-brand-sky/30 border-brand-sky",
    activeIcon: "text-sky-200",
    pillBg: "bg-brand-sky text-slate-950",
    buttonBg: "bg-brand-sky text-slate-950 hover:brightness-105",
  },
  gold: {
    glow: "0 12px 28px -4px rgba(250, 204, 21, 0.65)",
    activeBg: "bg-yellow-400/25 border-yellow-300/90",
    activeIcon: "text-yellow-300",
    pillBg: "bg-yellow-300 text-slate-950",
    buttonBg: "bg-yellow-300 text-slate-950 hover:brightness-105",
  },
};

/* =========================================================
   1. POP SOCIAL ICON (Tombol Bulat Kaca + Kartu Pop-Up)
   ========================================================= */
interface PopSocialIconProps {
  platform: string;
  handle: string;
  href: string;
  description: string;
  tone?: AccentTone;
  icon: ReactNode;
}

export function PopSocialIcon({
  platform,
  handle,
  href,
  description,
  tone = "sky",
  icon,
}: PopSocialIconProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const accent = ACCENT_STYLES[tone];

  // Tutup pop-up otomatis jika klik di luar area tombol
  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const handleToggle = () => {
    setRippleKey((prev) => prev + 1);
    setIsOpen((prev) => !prev);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center justify-center">
      {/* Tooltip Mini Mengambang saat Hover (ketika Pop-up utama tertutup) */}
      <AnimatePresence>
        {isHovered && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.85 }}
            transition={POPUP_TRANSITION}
            className="pointer-events-none absolute -top-11 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap"
          >
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold shadow-lg ${accent.pillBg}`}
            >
              {platform}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kartu Pop-Up Realistis saat Ikon Diklik */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.82 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.86 }}
            transition={POPUP_TRANSITION}
            className="absolute bottom-16 left-0 z-50 w-64 origin-bottom-left rounded-2xl border border-white/35 bg-[#0c4a6e]/95 p-4 text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.4)] backdrop-blur-xl sm:left-1/2 sm:-translate-x-1/2 sm:origin-bottom"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 shadow-inner ${accent.activeIcon}`}
                >
                  {icon}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-extrabold text-white">{platform}</p>
                  <p className="text-xs font-bold text-brand-sky">{handle}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup popup"
                className="rounded-full p-1 text-white/75 transition-colors hover:bg-white/15 hover:text-white"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-3 text-xs font-semibold leading-relaxed text-sky-100">
              {description}
            </p>

            <div className="mt-3.5 flex items-center gap-2">
              <motion.a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold shadow-sm transition-all ${accent.buttonBg}`}
              >
                <span>Kunjungi</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </motion.a>

              <motion.button
                type="button"
                onClick={handleCopyLink}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.92 }}
                aria-label={`Salin tautan ${platform}`}
                className="flex items-center justify-center gap-1 rounded-xl border border-white/30 bg-white/15 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/25"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-brand-mint" />
                    <span className="text-brand-mint">Disalin</span>
                  </>
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </motion.button>
            </div>

            {/* Panah Kecil di Bawah Pop-Up */}
            <div className="absolute -bottom-1.5 left-6 h-3 w-3 rotate-45 border-r border-b border-white/35 bg-[#0c4a6e] sm:left-1/2 sm:-translate-x-1/2" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tombol Ikon Bulat Kaca Glossy (Seperti Referensi) */}
      <motion.button
        type="button"
        onClick={handleToggle}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        aria-label={`Buka info ${platform}`}
        aria-expanded={isOpen}
        animate={{
          y: isOpen ? -6 : isHovered ? -5 : 0,
          scale: isOpen ? 1.12 : isHovered ? 1.08 : 1,
          boxShadow:
            isOpen || isHovered
              ? `${accent.glow}, inset 0 2px 4px rgba(255,255,255,0.75), inset 0 -3px 8px rgba(0,0,0,0.22)`
              : "0 4px 12px rgba(0,0,0,0.18), inset 0 2px 3px rgba(255,255,255,0.55), inset 0 -2px 6px rgba(0,0,0,0.18)",
        }}
        whileTap={{ scale: 0.88, y: 0 }}
        transition={SPRING_BOUNCE}
        className={`relative flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border-2 backdrop-blur-md transition-colors ${
          isOpen
            ? `${accent.activeBg} ${accent.activeIcon}`
            : "border-white/60 bg-white/15 text-white hover:border-white"
        }`}
      >
        {/* Kilauan Cembung Kaca di Bagian Atas */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 left-2 right-2 h-3.5 rounded-full bg-gradient-to-b from-white/50 to-transparent"
        />

        {/* Gelombang Riak Saat Diklik */}
        <AnimatePresence>
          {rippleKey > 0 && (
            <motion.span
              key={rippleKey}
              initial={{ scale: 0.7, opacity: 0.8 }}
              animate={{ scale: 1.7, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/80"
            />
          )}
        </AnimatePresence>

        <span className="relative z-10">{icon}</span>
      </motion.button>
    </div>
  );
}

/* =========================================================
   2. POP BADGE (Pil Kaca Glossy #Tagline + Pop-Up Detail)
   ========================================================= */
interface PopBadgeProps {
  label: string;
  popupTitle: string;
  popupText: string;
}

export function PopBadge({ label, popupTitle, popupText }: PopBadgeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (badgeRef.current && !badgeRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isOpen]);

  return (
    <div ref={badgeRef} className="relative inline-block">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.88 }}
            transition={POPUP_TRANSITION}
            className="absolute bottom-13 left-0 z-50 w-72 origin-bottom-left rounded-2xl border border-white/35 bg-[#0c4a6e]/95 p-4 text-white shadow-[0_20px_45px_-10px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.4)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-brand-mint">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-wide">
                  {popupTitle}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup popup"
                className="rounded-full p-1 text-white/75 hover:bg-white/15 hover:text-white"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 text-xs font-bold leading-relaxed text-white">
              {popupText}
            </p>
            <div className="absolute -bottom-1.5 left-8 h-3 w-3 rotate-45 border-r border-b border-white/35 bg-[#0c4a6e]" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        whileHover={{
          y: -3,
          scale: 1.04,
          boxShadow:
            "0 10px 25px -4px rgba(56, 189, 248, 0.5), inset 0 2px 4px rgba(255,255,255,0.65)",
        }}
        whileTap={{ scale: 0.93, y: 0 }}
        transition={SPRING_BOUNCE}
        className="relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border-2 border-white/55 bg-white/15 px-4 py-1.5 text-xs font-extrabold text-white shadow-[0_4px_12px_rgba(0,0,0,0.16),inset_0_2px_3px_rgba(255,255,255,0.5)] backdrop-blur-md"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 left-3 right-3 h-2.5 rounded-full bg-gradient-to-b from-white/45 to-transparent"
        />
        <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
        <span>{label}</span>
      </motion.button>
    </div>
  );
}

/* =========================================================
   3. POP INTERACTIVE ROW (Alamat / Email dengan Pop-Up Salin)
   ========================================================= */
interface PopInteractiveRowProps {
  icon: ReactNode;
  label: string;
  value: string;
  copyText: string;
  actionHref?: string;
  actionLabel?: string;
}

export function PopInteractiveRow({
  icon,
  label,
  value,
  copyText,
  actionHref,
  actionLabel,
}: PopInteractiveRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (rowRef.current && !rowRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isOpen]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div ref={rowRef} className="relative">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.9 }}
            transition={POPUP_TRANSITION}
            className="absolute bottom-full right-0 left-0 z-40 mb-2.5 rounded-2xl border border-white/35 bg-[#0c4a6e]/95 p-3.5 text-white shadow-[0_18px_40px_-10px_rgba(0,0,0,0.5)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-mint">
                {label}
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup"
                className="rounded-full p-0.5 text-white/70 hover:bg-white/15 hover:text-white"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                onClick={handleCopy}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.94 }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-mint px-3 py-2 text-xs font-extrabold text-slate-950"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Berhasil Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin {label}</span>
                  </>
                )}
              </motion.button>

              {actionHref && actionLabel && (
                <motion.a
                  href={actionHref}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.94 }}
                  className="flex items-center justify-center gap-1 rounded-xl border border-white/30 bg-white/15 px-3 py-2 text-xs font-extrabold text-white hover:bg-white/25"
                >
                  <span>{actionLabel}</span>
                  <ExternalLink className="h-3 w-3" />
                </motion.a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        whileHover={{
          y: -2,
          scale: 1.015,
          backgroundColor: "rgba(255, 255, 255, 0.22)",
        }}
        whileTap={{ scale: 0.97 }}
        transition={SPRING_BOUNCE}
        className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-white/20 bg-white/10 p-3 text-left text-sm font-bold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)] transition-colors"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/30 bg-white/15 text-white shadow-inner">
          {icon}
        </span>
        <span className="leading-snug pt-0.5 break-all sm:break-normal">{value}</span>
      </motion.button>
    </div>
  );
}

/* =========================================================
   4. POP LINK (Teks Tautan dengan Efek Pop-Up Pegas)
   ========================================================= */
interface PopLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function PopLink({ href, children, className = "", onClick }: PopLinkProps) {
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.04 }}
      whileTap={{ scale: 0.94 }}
      transition={SPRING_BOUNCE}
      className="inline-block"
    >
      <Link href={href} onClick={onClick} className={className}>
        {children}
      </Link>
    </motion.div>
  );
}