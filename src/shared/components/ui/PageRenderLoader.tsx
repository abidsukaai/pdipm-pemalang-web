"use client";

import { Suspense, useState, useEffect, useRef, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";
import { SITE_CONFIG } from "@/shared/config/site";

interface PageRenderLoaderProps {
  children: ReactNode;
}

function PathnameWatcher({
  onPathChange,
}: {
  onPathChange: (pathname: string) => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    onPathChange(pathname);
  }, [pathname, onPathChange]);

  return null;
}

export function PageRenderLoader({ children }: PageRenderLoaderProps) {
  const [activePath, setActivePath] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(18);
  const [logoError, setLogoError] = useState(false);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (activePath === null) return;

    setIsLoading(true);
    setProgress(isInitialMount.current ? 16 : 32);

    // Durasi sedikit lebih panjang saat pertama kali buka web, lebih cepat saat pindah menu
    const totalDuration = isInitialMount.current ? 850 : 480;
    isInitialMount.current = false;

    const step1 = setTimeout(() => setProgress(64), totalDuration * 0.35);
    const step2 = setTimeout(() => setProgress(92), totalDuration * 0.72);
    const step3 = setTimeout(() => setProgress(100), totalDuration * 0.9);
    const finishTimer = setTimeout(() => {
      setIsLoading(false);
    }, totalDuration);

    return () => {
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(step3);
      clearTimeout(finishTimer);
    };
  }, [activePath]);

  const statusText =
    progress < 45
      ? "Menyiapkan tampilan..."
      : progress < 85
      ? "Memuat konten halaman..."
      : "Siap!";

  return (
    <div className="relative min-h-screen">
      <Suspense fallback={null}>
        <PathnameWatcher onPathChange={setActivePath} />
      </Suspense>

      {/* =========================================================
          LAYAR OVERLAY BLUR + KARTU LOADING 2D PD IPM PEMALANG
         ========================================================= */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="pdipm-render-loader"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: "easeOut" }}
            aria-live="polite"
            aria-busy="true"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0c4a6e]/25 px-4 backdrop-blur-md"
          >
            {/* Pendaran Glow Latar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-72 w-72 rounded-full bg-gradient-to-tr from-brand-sky/45 to-brand-mint/45 blur-3xl"
            />

            {/* Kartu Loading Utama */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -10 }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 26,
              }}
              className="relative w-full max-w-xs sm:max-w-sm"
            >
              {/* Bayangan Offset 2D Hijau Muda */}
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[28px] border-2 border-[#0c4a6e] bg-gradient-to-br from-brand-mint to-brand-sky"
              />

              {/* Elemen Bintang 8 Sisi Berputar di Sudut Kartu */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -right-6 z-20"
              >
                <AsteriskOrnament
                  className="h-14 w-14 drop-shadow-[0_4px_10px_rgba(12,74,110,0.3)]"
                  variant="gradient"
                />
              </div>

              <div className="relative z-10 overflow-hidden rounded-[28px] border-[3px] border-[#0c4a6e] bg-white p-6 text-center shadow-xl">
                {/* Bar Dekoratif Atas */}
                <div
                  aria-hidden="true"
                  className="mx-auto mb-5 h-1.5 w-14 rounded-full bg-gradient-to-r from-brand-blue via-brand-sky to-brand-mint"
                />

                {/* Wadah Logo / Bintang Berputar dengan Cincin Denyut */}
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                  <motion.span
                    animate={{ scale: [1, 1.18, 1], opacity: [0.55, 0.15, 0.55] }}
                    transition={{
                      duration: 1.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-0 rounded-full border-2 border-brand-sky bg-brand-ice"
                  />

                  <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-gradient-to-br from-brand-ice to-brand-mint-light/70 p-2.5 shadow-[3px_3px_0px_#0c4a6e]">
                    {!logoError ? (
                      <img
                        src="/images/brand/logo-ipm.png"
                        alt="Logo PD IPM Pemalang"
                        onError={() => setLogoError(true)}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <AsteriskOrnament
                        className="h-10 w-10"
                        variant="gradient"
                      />
                    )}
                  </div>
                </div>

                {/* Nama Organisasi & Tagline */}
                <div className="mt-4 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[10px] font-black text-[#0c4a6e]">
                    <Sparkles className="h-3 w-3" />
                    <span>#PelajarHarmoni</span>
                  </div>
                  <h2 className="text-lg font-black tracking-tight text-[#0c4a6e]">
                    {SITE_CONFIG.name}
                  </h2>
                </div>

                {/* Progress Bar Halus (Biru -> Biru Muda -> Hijau Muda) */}
                <div className="mt-5 space-y-2">
                  <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#0c4a6e] bg-brand-ice p-0.5">
                    <motion.div
                      initial={{ width: "12%" }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.28, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-[#0369a1] via-[#38bdf8] to-[#4ade80]"
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-extrabold">
                    <span className="text-slate-500">{statusText}</span>
                    <span className="text-brand-blue-deep">{progress}%</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          KONTEN HALAMAN (BLUR SAAT LOADING -> TAJAM SAAT SELESAI)
         ========================================================= */}
      <motion.div
        animate={{
          filter: isLoading ? "blur(10px)" : "blur(0px)",
          scale: isLoading ? 0.992 : 1,
        }}
        transition={{ duration: 0.42, ease: "easeOut" }}
        className={`flex min-h-screen flex-col ${
          isLoading ? "pointer-events-none select-none" : ""
        }`}
      >
        {children}
      </motion.div>
    </div>
  );
}