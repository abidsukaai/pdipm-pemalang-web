"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Newspaper,
  Library,
  Calendar,
  Images,
  Users,
  Building2,
  ClipboardCheck,
  FileText,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Activity,
  KeyRound,
  Loader2,
  Grid2x2,
} from "lucide-react";
import { AdminUser } from "@/features/auth/auth.dto";
import { ChangePasswordModal } from "@/features/auth/components/ChangePasswordModal";
import { apiClient } from "@/shared/lib/api-client";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

interface AdminShellProps {
  admin: AdminUser;
  children: ReactNode;
}

export const ADMIN_NAV_ITEMS = [
  {
    label: "Ringkasan",
    shortLabel: "Beranda",
    pageTitle: "Ringkasan Dashboard",
    pageSubtitle: "Pantau seluruh konten live PD IPM Pemalang",
    href: "/admin",
    icon: LayoutDashboard,
    badge: null,
  },
  {
    label: "Berita & Opini",
    shortLabel: "Berita",
    pageTitle: "Berita & Opini",
    pageSubtitle: "Kelola artikel publikasi dan sorotan utama",
    href: "/admin/berita",
    icon: Newspaper,
    badge: "PIP",
  },
  {
    label: "Perpustakaan",
    shortLabel: "Pustaka",
    pageTitle: "Perpustakaan Digital",
    pageSubtitle: "Kelola E-book, Karya Ilmiah, Artikel, dan Opini",
    href: "/admin/perpustakaan",
    icon: Library,
    badge: "PIP",
  },
  {
    label: "Agenda Kegiatan",
    shortLabel: "Agenda",
    pageTitle: "Agenda Kegiatan",
    pageSubtitle: "Atur jadwal kegiatan dan status pelaksanaan",
    href: "/admin/kegiatan",
    icon: Calendar,
    badge: "Org",
  },
  {
    label: "Galeri & Drive",
    shortLabel: "Galeri",
    pageTitle: "Galeri & Google Drive",
    pageSubtitle: "Kelola foto dokumentasi dan tautan arsip Drive",
    href: "/admin/galeri",
    icon: Images,
    badge: "Foto",
  },
  {
    label: "Struktur PDIPM",
    shortLabel: "Struktur",
    pageTitle: "Struktur PD IPM",
    pageSubtitle: "Perbarui Pimpinan Harian dan 8 Bidang Gerakan",
    href: "/admin/struktur",
    icon: Users,
    badge: "3D",
  },
  {
    label: "Data PC & PR",
    shortLabel: "PC & PR",
    pageTitle: "Direktori PC & PR",
    pageSubtitle: "Kelola data cabang per Sub dan ranting",
    href: "/admin/pc-pr",
    icon: Building2,
    badge: "Sub",
  },
  {
    label: "Absensi Rapat",
    shortLabel: "Absensi",
    pageTitle: "Absensi Setiap Rapat",
    pageSubtitle: "Rekap kehadiran rapat internal PD IPM Pemalang",
    href: "/admin/absensi",
    icon: ClipboardCheck,
    badge: "Org",
  },
  {
    label: "Profil Organisasi",
    shortLabel: "Profil",
    pageTitle: "Profil Organisasi",
    pageSubtitle: "Sunting identitas, sejarah, visi, misi, dan kontak",
    href: "/admin/profil",
    icon: FileText,
    badge: null,
  },
  {
    label: "Akun & Role",
    shortLabel: "Akun",
    pageTitle: "Manajemen Akun & Role",
    pageSubtitle: "Kelola akun Ketua Umum, Pimpinan Harian, dan 8 Bidang",
    href: "/admin/users",
    icon: ShieldCheck,
    badge: "RBAC",
  },
  {
    label: "Aktivitas & Audit",
    shortLabel: "Audit",
    pageTitle: "Aktivitas & Audit Sistem",
    pageSubtitle:
      "Pantau riwayat login akun dan jejak perubahan konten multi-bidang",
    href: "/admin/aktivitas",
    icon: Activity,
    badge: "Log",
  },
];

function getAdminInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const isNavActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  const activeItem =
    ADMIN_NAV_ITEMS.find((item) => isNavActive(item.href)) ||
    ADMIN_NAV_ITEMS[0];

  const mobileDockItems = ADMIN_NAV_ITEMS.slice(0, 4);
  const adminInitials = getAdminInitials(admin.name);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await apiClient.post("/api/auth/logout");
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#0c4a6e] via-[#075985] to-[#0369a1] p-5 text-white">
      <div>
        {/* Brand Admin */}
        <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-5">
          <Link
            href="/admin"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-white p-1.5 shadow-[3px_3px_0px_#4ade80]">
              {!logoError ? (
                <img
                  src="/images/brand/logo-ipm.png"
                  alt="Logo PD IPM"
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <AsteriskOrnament className="h-7 w-7" variant="gradient" />
              )}
            </div>
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Admin PD IPM
              </p>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-brand-mint">
                Pemalang Panel
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu sidebar"
            className="cursor-pointer rounded-xl bg-white/10 p-1.5 text-white hover:bg-white/20 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Menu Navigasi Modul */}
        <nav className="mt-5 space-y-1.5" aria-label="Menu Dashboard Admin">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`group flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-extrabold transition-all ${
                  active
                    ? "border-2 border-[#0c4a6e] bg-brand-mint text-[#0c4a6e] shadow-[3px_3px_0px_#082f49]"
                    : "text-sky-100 hover:bg-white/12 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-[#0c4a6e]" : "text-brand-sky"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>

                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                      active
                        ? "bg-[#0c4a6e] text-brand-mint"
                        : "bg-white/15 text-sky-100"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Sidebar: Profil Admin, Ganti Sandi & Logout */}
      <div className="mt-5 space-y-2.5 border-t border-white/15 pt-4">
        <div className="rounded-2xl border border-white/20 bg-white/10 p-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand-mint" />
            <p className="truncate text-xs font-black text-white">
              {admin.name}
            </p>
          </div>
          <p className="mt-0.5 truncate text-[11px] font-semibold text-sky-200">
            {admin.email}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            setPasswordModalOpen(true);
          }}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-white/30 bg-white/12 px-4 py-2 text-xs font-black text-white transition-colors hover:bg-white/20"
        >
          <KeyRound className="h-3.5 w-3.5 text-brand-mint" />
          <span>Ubah Kata Sandi</span>
        </button>

        <button
          type="button"
          disabled={isLoggingOut}
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-white px-4 py-2.5 text-xs font-black text-rose-700 shadow-[3px_3px_0px_#082f49] transition-colors hover:bg-rose-50 disabled:opacity-60"
        >
          {isLoggingOut ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Keluar...</span>
            </>
          ) : (
            <>
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar Sesi Admin</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f4faff]">
      {/* Sidebar Desktop */}
      <aside className="hidden w-68 shrink-0 border-r-[3px] border-[#0c4a6e] lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Sidebar Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          >
            <motion.aside
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-72 border-r-[3px] border-[#0c4a6e]"
            >
              {SidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Area Konten Utama */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b-2 border-sky-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:border-b-[3px] lg:border-[#0c4a6e] lg:px-8 lg:py-3.5">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu navigasi admin"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice text-[#0c4a6e] shadow-[2px_2px_0px_#0c4a6e] transition-transform active:scale-95 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-base font-black tracking-tight text-[#0c4a6e] sm:text-lg lg:text-xl">
                    {activeItem.pageTitle}
                  </h1>
                  <span className="hidden items-center gap-1 rounded-full border border-emerald-300 bg-brand-mint-light px-2.5 py-0.5 text-[10px] font-black text-emerald-900 sm:inline-flex">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-600" />
                    <span>Live</span>
                  </span>
                </div>
                <p className="truncate text-[11px] font-bold text-slate-500 sm:text-xs">
                  {activeItem.pageSubtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-brand-mint-light px-2.5 py-1 text-[10px] font-black text-emerald-900 sm:hidden">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-600" />
                <span>Live</span>
              </span>

              <div className="flex items-center gap-2.5 rounded-full border-2 border-[#0c4a6e] bg-gradient-to-r from-brand-ice to-white py-1 pr-1.5 pl-1.5 shadow-[2px_2px_0px_#0c4a6e] sm:pr-3.5">
                <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#0c4a6e] bg-gradient-to-br from-[#0c4a6e] to-[#0284c7] text-xs font-black text-brand-mint">
                  {adminInitials}
                  <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                </div>

                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-[160px] truncate text-xs font-black leading-tight text-[#0c4a6e]">
                    {admin.name}
                  </p>
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-brand-blue">
                    {admin.role === "SUPER_ADMIN" ? "Admin Utama" : "Editor"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 pt-4 pb-26 sm:px-6 sm:pt-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* Floating Bottom Navigation Bar (Mobile) */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="fixed inset-x-3 bottom-3 z-40 lg:hidden"
      >
        <div className="mx-auto flex max-w-md items-center justify-around rounded-[26px] border-2 border-[#0c4a6e] bg-[#082f49]/95 px-2 py-2 text-white shadow-[0_12px_28px_-6px_rgba(8,47,73,0.55)] backdrop-blur-md">
          {mobileDockItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-w-[58px] flex-col items-center gap-1 rounded-2xl px-2.5 py-1.5 transition-all ${
                  active
                    ? "bg-brand-mint text-[#0c4a6e] shadow-xs"
                    : "text-sky-200 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 stroke-[2.4]" />
                <span className="text-[10px] font-black leading-none">
                  {item.shortLabel}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex min-w-[58px] cursor-pointer flex-col items-center gap-1 rounded-2xl px-2.5 py-1.5 text-sky-200 transition-colors hover:text-white"
          >
            <Grid2x2 className="h-4 w-4 stroke-[2.4]" />
            <span className="text-[10px] font-black leading-none">Lainnya</span>
          </button>
        </div>
      </nav>

      {/* Modal Ubah Kata Sandi Mandiri */}
      <ChangePasswordModal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        userEmail={admin.email}
      />
    </div>
  );
}
