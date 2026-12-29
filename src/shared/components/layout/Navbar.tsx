"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronDown, LogIn } from "lucide-react";
import { NAV_LINKS, SITE_CONFIG } from "@/shared/config/site";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

const NAV_SPRING = {
  type: "spring" as const,
  stiffness: 440,
  damping: 22,
};

const LOGO_POP_SPRING = {
  type: "spring" as const,
  stiffness: 360,
  damping: 14,
};

const DROPDOWN_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 26,
  mass: 0.7,
};

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileDropdown, setMobileDropdown] = useState<string | null>(null);
  const [logoExpanded, setLogoExpanded] = useState(false);
  const [logoImgError, setLogoImgError] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const logoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  // Efek membesar saat Logo PD IPM Pemalang diklik
  const handleLogoClick = () => {
    setMobileOpen(false);
    setOpenDropdown(null);
    setLogoExpanded(true);
    if (logoTimerRef.current) clearTimeout(logoTimerRef.current);
    logoTimerRef.current = setTimeout(() => {
      setLogoExpanded(false);
    }, 650);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
      if (logoTimerRef.current) clearTimeout(logoTimerRef.current);
    };
  }, []);

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full px-3 pt-3 pb-2 sm:px-6 lg:px-8 pointer-events-none"
    >
      {/* Wadah Navbar Floating Pill */}
      <div className="pointer-events-auto mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 rounded-full border-2 border-sky-200/90 bg-white/95 px-4 shadow-[0_12px_32px_-12px_rgba(3,105,161,0.28)] backdrop-blur-md sm:h-17 sm:px-5">
        {/* Kiri: Logo & Identitas (Membesar saat diklik) */}
        <motion.div
          animate={{
            scale: logoExpanded ? 1.24 : 1,
          }}
          whileHover={{ scale: logoExpanded ? 1.26 : 1.05 }}
          whileTap={{ scale: 1.2 }}
          transition={LOGO_POP_SPRING}
          className="origin-left shrink-0 z-20"
        >
          <Link
            href="/"
            onClick={handleLogoClick}
            className="flex items-center gap-2.5 group whitespace-nowrap"
          >
            {!logoImgError ? (
              <img
                src="/images/brand/logo-ipm.png"
                alt="Logo PD IPM Pemalang"
                onError={() => setLogoImgError(true)}
                className="h-10 w-10 shrink-0 object-contain drop-shadow-xs"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-ice border border-sky-200">
                <AsteriskOrnament
                  className="h-6 w-6"
                  variant="gradient"
                  speed="slow"
                />
              </div>
            )}

            <div className="flex flex-col leading-tight">
              <span className="text-sm font-black tracking-tight text-[#0c4a6e] sm:text-base">
                {SITE_CONFIG.name}
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-blue">
                {SITE_CONFIG.tagline}
              </span>
            </div>
          </Link>
        </motion.div>

        {/* Tengah: Menu Navigasi Desktop (Aktif mulai layar lg / 1024px agar tablet 768px rapi) */}
        <nav
          className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 whitespace-nowrap"
          aria-label="Navigasi Utama"
        >
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            const hasChildren = Boolean(
              item.children && item.children.length > 0
            );
            const isOpen = openDropdown === item.label;

            if (hasChildren && item.children) {
              return (
                <div
                  key={item.href}
                  className="relative shrink-0"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <motion.button
                    type="button"
                    onClick={() =>
                      setOpenDropdown((prev) =>
                        prev === item.label ? null : item.label
                      )
                    }
                    whileHover={{ y: -1.5, scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    transition={NAV_SPRING}
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    className={`relative inline-flex cursor-pointer items-center gap-1 overflow-hidden rounded-full px-2.5 py-2 text-[13px] font-extrabold whitespace-nowrap transition-all xl:gap-1.5 xl:px-4 xl:text-sm ${
                      active || isOpen
                        ? "bg-gradient-to-b from-[#38bdf8] to-[#0284c7] text-white shadow-[0_3px_0_#0369a1,inset_0_2px_2px_rgba(255,255,255,0.45)]"
                        : "text-[#0c4a6e] hover:bg-brand-ice hover:text-brand-blue"
                    }`}
                  >
                    <span>{item.label}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="inline-flex"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </motion.span>
                  </motion.button>

                  {/* Pop-Up Dropdown */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.94 }}
                        transition={DROPDOWN_SPRING}
                        className="absolute left-0 top-full z-50 pt-3.5"
                      >
                        <div className="relative w-64 rounded-3xl border-2 border-sky-100 bg-white/95 p-2.5 shadow-[0_20px_50px_-15px_rgba(3,105,161,0.3)] backdrop-blur-xl">
                          <div className="absolute -top-2 left-8 h-3.5 w-3.5 rotate-45 rounded-tl-xs border-t-2 border-l-2 border-sky-100 bg-white" />

                          <div className="relative z-10 flex flex-col gap-1">
                            {item.children.map((sub) => {
                              const subActive = pathname === sub.href;
                              return (
                                <motion.div
                                  key={sub.href}
                                  whileHover={{ x: 3, scale: 1.015 }}
                                  whileTap={{ scale: 0.97 }}
                                  transition={NAV_SPRING}
                                >
                                  <Link
                                    href={sub.href}
                                    onClick={() => setOpenDropdown(null)}
                                    className={`group flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-bold transition-all ${
                                      subActive
                                        ? "bg-gradient-to-r from-brand-sky-light to-brand-mint-light/70 text-brand-blue-deep"
                                        : "text-slate-700 hover:bg-brand-ice hover:text-brand-blue"
                                    }`}
                                  >
                                    <span
                                      className={`h-2.5 w-2.5 shrink-0 rounded-full transition-all ${
                                        subActive
                                          ? "bg-brand-blue ring-4 ring-brand-mint/40"
                                          : "bg-brand-sky/50 group-hover:scale-110 group-hover:bg-brand-mint"
                                      }`}
                                    />
                                    <span>{sub.label}</span>
                                  </Link>
                                </motion.div>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <motion.div
                key={item.href}
                whileHover={{ y: -1.5, scale: 1.03 }}
                whileTap={{ scale: 0.94 }}
                transition={NAV_SPRING}
                className="shrink-0"
              >
                <Link
                  href={item.href}
                  className={`relative inline-block overflow-hidden rounded-full px-2.5 py-2 text-[13px] font-extrabold whitespace-nowrap transition-all xl:px-4 xl:text-sm ${
                    active
                      ? "bg-gradient-to-b from-[#38bdf8] to-[#0284c7] text-white shadow-[0_3px_0_#0369a1,inset_0_2px_2px_rgba(255,255,255,0.45)]"
                      : "text-[#0c4a6e] hover:bg-brand-ice hover:text-brand-blue"
                  }`}
                >
                  {/* Kilauan Diagonal Halus di Tombol Aktif */}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2 -left-2 h-12 w-10 rotate-12 bg-white/20"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Kanan: Tombol Pill Login Menonjol (Gaya 3D Cerah) */}
        <div className="hidden lg:flex shrink-0 items-center">
          <motion.div
            whileHover={{ y: -2, scale: 1.05 }}
            whileTap={{ scale: 0.93, y: 1 }}
            transition={NAV_SPRING}
          >
            <Link
              href="/login"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-brand-mint px-4 py-2 text-[13px] font-black text-[#0c4a6e] shadow-[0_3px_0_#15803d,inset_0_2px_2px_rgba(255,255,255,0.55)] transition-all hover:brightness-105 xl:px-5 xl:py-2.5 xl:text-sm"
            >
              <LogIn className="h-4 w-4" />
              <span>Login</span>
            </Link>
          </motion.div>
        </div>

        {/* Tombol Hamburger (Mobile & Tablet < 1024px) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full p-2.5 text-[#0c4a6e] hover:bg-brand-ice lg:hidden"
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </motion.button>
      </div>

      {/* Dropdown Menu Mobile & Tablet (Melayang absolute di atas halaman, tidak mendorong hero) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={DROPDOWN_SPRING}
            className="pointer-events-auto absolute inset-x-3 top-full z-40 mt-0.5 mx-auto max-h-[calc(100dvh-6rem)] max-w-7xl overflow-y-auto rounded-3xl border-2 border-sky-200 bg-white/95 shadow-2xl backdrop-blur-xl sm:inset-x-6 lg:hidden"
          >
            <nav className="flex flex-col space-y-1 px-4 py-4">
              {NAV_LINKS.map((item) => {
                const active = isActive(item.href);
                const hasChildren = Boolean(
                  item.children && item.children.length > 0
                );
                const isSubOpen = mobileDropdown === item.label;

                if (hasChildren && item.children) {
                  return (
                    <div key={item.href} className="space-y-1">
                      <button
                        type="button"
                        onClick={() =>
                          setMobileDropdown((prev) =>
                            prev === item.label ? null : item.label
                          )
                        }
                        className={`flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-colors ${
                          active || isSubOpen
                            ? "bg-brand-sky-light text-brand-blue-deep"
                            : "text-[#0c4a6e] hover:bg-slate-50"
                        }`}
                      >
                        <span>{item.label}</span>
                        <motion.span
                          animate={{ rotate: isSubOpen ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </motion.span>
                      </button>

                      <AnimatePresence>
                        {isSubOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden pl-4"
                          >
                            <div className="flex flex-col space-y-1 border-l-2 border-brand-sky/40 pl-3 py-1">
                              {item.children.map((sub) => {
                                const subActive = pathname === sub.href;
                                return (
                                  <Link
                                    key={sub.href}
                                    href={sub.href}
                                    onClick={() => {
                                      setMobileOpen(false);
                                      setMobileDropdown(null);
                                    }}
                                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-bold transition-colors ${
                                      subActive
                                        ? "bg-brand-mint-light/80 text-brand-blue-deep"
                                        : "text-slate-600 hover:bg-brand-ice hover:text-brand-blue"
                                    }`}
                                  >
                                    <span
                                      className={`h-2 w-2 rounded-full ${
                                        subActive
                                          ? "bg-brand-blue"
                                          : "bg-brand-mint"
                                      }`}
                                    />
                                    <span>{sub.label}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <motion.div key={item.href} whileTap={{ scale: 0.97 }}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-2xl px-4 py-2.5 text-sm font-extrabold transition-colors ${
                        active
                          ? "bg-gradient-to-r from-brand-sky to-brand-blue text-white"
                          : "text-[#0c4a6e] hover:bg-slate-50"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                );
              })}
              <div className="pt-3 mt-2 border-t border-slate-100">
                <motion.div whileTap={{ scale: 0.95 }}>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-mint px-5 py-2.5 text-sm font-black text-[#0c4a6e] shadow-[0_3px_0_#15803d]"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Login</span>
                  </Link>
                </motion.div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
