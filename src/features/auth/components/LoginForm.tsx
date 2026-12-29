"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  UserRound,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import { apiClient, getErrorMessage } from "@/shared/lib/api-client";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";
import { SITE_CONFIG } from "@/shared/config/site";
import { AdminUser } from "@/features/auth/auth.dto";

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 24,
};

interface LoginResponse {
  user: AdminUser;
  redirectTo: string;
  message: string;
}

export function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!identifier.trim() || !password) {
      setErrorMessage("Mohon lengkapi email/username dan kata sandi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiClient.post<LoginResponse>("/api/auth/login", {
        email: identifier.trim(),
        password,
      });
      router.push(res.redirectTo || "/admin");
      router.refresh();
    } catch (err) {
      setErrorMessage(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0c4a6e] via-[#0369a1] to-[#38bdf8] px-4 py-10">
      {/* Glow & Pola Grid Latar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="animate-footer-glow-primary absolute -top-24 -left-24 h-[28rem] w-[28rem] rounded-full bg-brand-mint/35 blur-[110px]" />
        <div className="animate-footer-glow-secondary absolute -bottom-24 right-0 h-[28rem] w-[28rem] rounded-full bg-sky-200/35 blur-[110px]" />
        <div
          className="absolute inset-0 opacity-12"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
      </div>

      {/* Tombol Kembali ke Website Publik */}
      <div className="absolute top-5 left-4 z-20 sm:top-7 sm:left-8">
        <motion.div whileHover={{ x: -3 }} transition={SPRING}>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-white px-4 py-2 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-colors hover:bg-brand-ice"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </motion.div>
      </div>

      {/* Kartu Login 2D PD IPM Pemalang */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={SPRING}
        className="relative z-10 w-full max-w-md"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 -right-7 z-0"
        >
          <AsteriskOrnament
            className="h-20 w-20 drop-shadow-[0_6px_14px_rgba(12,74,110,0.4)]"
            variant="gradient"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 -left-7 z-0"
        >
          <AsteriskOrnament
            className="h-16 w-16"
            variant="solid-mint"
            reverse
          />
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-3 translate-y-3 rounded-[32px] border-[3px] border-[#0c4a6e] bg-gradient-to-br from-brand-mint to-brand-sky"
        />

        <div className="relative z-10 overflow-hidden rounded-[32px] border-[3px] border-[#0c4a6e] bg-white p-7 shadow-2xl sm:p-9">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-gradient-to-br from-brand-ice to-brand-mint-light/70 p-2.5 shadow-[4px_4px_0px_#0c4a6e]">
              {!logoError ? (
                <img
                  src="/images/brand/logo-ipm.png"
                  alt="Logo PD IPM Pemalang"
                  width={44}
                  height={44}
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <AsteriskOrnament className="h-10 w-10" variant="gradient" />
              )}
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#0c4a6e] bg-brand-mint px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#0c4a6e]">
              <Sparkles className="h-3 w-3" />
              <span>Portal Internal Pengurus</span>
            </div>

            <h1 className="mt-2.5 text-2xl font-black tracking-tight text-[#0c4a6e]">
              Masuk Dashboard
            </h1>
            <p className="mt-1 text-xs font-bold text-slate-500">
              {SITE_CONFIG.name} • {SITE_CONFIG.period}
            </p>
          </div>

          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border-2 border-rose-500 bg-rose-50 p-3.5 text-xs font-bold text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="login-identifier"
                className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]"
              >
                Email atau Username
              </label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-blue" />
                <input
                  id="login-identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Masukkan username atau email"
                  className="w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 py-3 pr-4 pl-11 text-sm font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-black uppercase tracking-wider text-[#0c4a6e]"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-brand-blue" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-2xl border-2 border-sky-200 bg-brand-ice/60 py-3 pr-11 pl-11 text-sm font-bold text-[#0c4a6e] placeholder:text-slate-400 focus:border-[#0c4a6e] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan sandi" : "Lihat kata sandi"
                  }
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-xl p-1.5 text-slate-500 hover:bg-sky-100 hover:text-[#0c4a6e]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={isSubmitting ? undefined : { y: -2, scale: 1.02 }}
              whileTap={isSubmitting ? undefined : { scale: 0.96 }}
              transition={SPRING}
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint py-3.5 text-sm font-black text-[#0c4a6e] shadow-[4px_4px_0px_#0c4a6e] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memverifikasi Sesi...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Masuk ke Portal</span>
                </>
              )}
            </motion.button>
          </form>

          {/* Panduan Pemulihan Akses */}
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold text-slate-500">
            <HelpCircle className="h-3.5 w-3.5 shrink-0 text-brand-blue" />
            <span>
              Lupa kata sandi? Hubungi Admin Utama via{" "}
              <a
                href={`mailto:${SITE_CONFIG.email}?subject=Permintaan%20Reset%20Akun%20Portal%20PD%20IPM%20Pemalang`}
                className="font-extrabold text-brand-blue hover:underline"
              >
                email resmi
              </a>
              .
            </span>
          </p>

          <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-sky-100 bg-brand-ice/70 px-3.5 py-2.5 text-[11px] font-bold text-slate-600">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>Koneksi terenkripsi &amp; akses berbasis peran</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
