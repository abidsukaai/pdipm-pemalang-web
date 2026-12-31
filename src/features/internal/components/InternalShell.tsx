"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Loader2,
  ShieldCheck,
  LayoutDashboard,
  ArrowLeft,
  KeyRound,
} from "lucide-react";
import { AdminUser } from "@/features/auth/auth.dto";
import { ChangePasswordModal } from "@/features/auth/components/ChangePasswordModal";
import { getRoleMeta } from "@/shared/lib/rbac";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

interface InternalShellProps {
  user: AdminUser;
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function InternalShell({
  user,
  title,
  subtitle,
  children,
}: InternalShellProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const roleMeta = getRoleMeta(user.role);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4faff]">
      {/* Header Utama */}
      <header className="sticky top-0 z-30 border-b-[3px] border-[#0c4a6e] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Kiri: Logo & Judul */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice p-1.5 shadow-[3px_3px_0px_#0c4a6e]">
              {!logoError ? (
                <img
                  src="/images/brand/logo-ipm.png"
                  alt="Logo PD IPM Pemalang"
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <AsteriskOrnament className="h-7 w-7" variant="gradient" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-base font-black tracking-tight text-[#0c4a6e] sm:text-lg">
                  {title}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black uppercase text-[#0c4a6e]">
                  <ShieldCheck className="h-3 w-3" />
                  <span>{roleMeta.shortLabel}</span>
                </span>
              </div>
              <p className="truncate text-[11px] font-bold text-slate-500 sm:text-xs">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Kanan: Aksi Cepat, Ubah Sandi & Logout */}
          <div className="flex shrink-0 items-center gap-2">
            {user.role === "SUPER_ADMIN" && (
              <Link
                href="/admin"
                className="hidden items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-ice px-3.5 py-2 text-xs font-black text-[#0c4a6e] hover:bg-sky-100 sm:inline-flex"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Panel Admin</span>
              </Link>
            )}

            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full border-2 border-sky-200 bg-white px-3.5 py-2 text-xs font-black text-[#0c4a6e] hover:border-[#0c4a6e] md:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </Link>

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              title="Ubah kata sandi akun"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-ice px-3 py-2 text-xs font-black text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] hover:bg-sky-100"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ganti Sandi</span>
            </button>

            <button
              type="button"
              disabled={isLoggingOut}
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-rose-50 px-3.5 py-2 text-xs font-black text-rose-700 shadow-[2px_2px_0px_#0c4a6e] hover:bg-rose-100 disabled:opacity-60"
            >
              {isLoggingOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Modal Ubah Kata Sandi Mandiri */}
      <ChangePasswordModal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        userEmail={user.email}
      />
    </div>
  );
}
