"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Newspaper,
  Calendar,
  Images,
  Building2,
  Users,
  FileText,
  ArrowUpRight,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  BarChart3,
} from "lucide-react";
import { AdminUser } from "@/features/auth/auth.dto";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

export interface AdminOverviewStats {
  newsCount: number;
  eventsCount: number;
  upcomingEventsCount: number;
  galleryCount: number;
  cabangCount: number;
  rantingCount: number;
  bidangCount: number;
}

interface AdminOverviewViewProps {
  admin: AdminUser;
  stats: AdminOverviewStats;
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 24,
};

export function AdminOverviewView({ admin, stats }: AdminOverviewViewProps) {
  const statCards = [
    {
      label: "Berita & Opini",
      value: String(stats.newsCount),
      badge: "Aktif",
      sub: "Artikel terbit",
      href: "/admin/berita",
      icon: Newspaper,
      cardBg: "bg-white",
      iconBg: "bg-[#e0f2fe] text-[#0369a1]",
      badgeBg: "bg-sky-100 text-[#0369a1]",
    },
    {
      label: "Agenda Kegiatan",
      value: String(stats.eventsCount),
      badge: `${stats.upcomingEventsCount} aktif`,
      sub: "Jadwal terdaftar",
      href: "/admin/kegiatan",
      icon: Calendar,
      cardBg: "bg-white",
      iconBg: "bg-brand-mint-light text-emerald-800",
      badgeBg: "bg-brand-mint-light text-emerald-800",
    },
    {
      label: "Foto Galeri",
      value: String(stats.galleryCount),
      badge: "Drive",
      sub: "Arsip visual live",
      href: "/admin/galeri",
      icon: Images,
      cardBg: "bg-white",
      iconBg: "bg-sky-100 text-[#0284c7]",
      badgeBg: "bg-sky-100 text-[#0284c7]",
    },
    {
      label: "Jejaring PC & PR",
      value: `${stats.cabangCount} PC`,
      badge: `${stats.rantingCount} PR`,
      sub: "Tersebar 3 Sub",
      href: "/admin/pc-pr",
      icon: Building2,
      cardBg: "bg-white",
      iconBg: "bg-[#0c4a6e] text-brand-mint",
      badgeBg: "bg-brand-mint text-[#0c4a6e]",
    },
  ];

  // Data grafik batang distribusi konten live (proporsional seperti referensi mobile dashboard)
  const chartItems = [
    { label: "Berita", count: stats.newsCount, color: "from-[#0284c7] to-[#38bdf8]" },
    { label: "Agenda", count: stats.eventsCount, color: "from-[#0369a1] to-[#0ea5e9]" },
    { label: "Galeri", count: stats.galleryCount, color: "from-[#059669] to-[#4ade80]" },
    { label: "Bidang", count: stats.bidangCount, color: "from-[#0c4a6e] to-[#0284c7]" },
    { label: "PC", count: stats.cabangCount, color: "from-[#0284c7] to-[#4ade80]" },
    { label: "PR", count: stats.rantingCount, color: "from-[#0c4a6e] to-[#38bdf8]" },
  ];

  const maxCount = Math.max(...chartItems.map((c) => c.count), 1);

  const quickModules = [
    {
      title: "Berita & Opini",
      desc: "Tambah artikel baru, pilih sorotan utama, atau sunting berita daerah.",
      href: "/admin/berita",
      icon: Newspaper,
      tag: `${stats.newsCount} item`,
    },
    {
      title: "Agenda Kegiatan",
      desc: "Atur jadwal kegiatan, tempat pelaksanaan, dan status agenda.",
      href: "/admin/kegiatan",
      icon: Calendar,
      tag: `${stats.eventsCount} item`,
    },
    {
      title: "Galeri & Drive",
      desc: "Unggah foto kegiatan baru dan ubah link folder Google Drive.",
      href: "/admin/galeri",
      icon: Images,
      tag: `${stats.galleryCount} foto`,
    },
    {
      title: "Struktur PDIPM",
      desc: `Atur foto PNG 3D Pimpinan Harian dan ${stats.bidangCount} Bidang.`,
      href: "/admin/struktur",
      icon: Users,
      tag: `${stats.bidangCount} bidang`,
    },
    {
      title: "Data PC & PR",
      desc: "Perbarui BPH PC, SK PDF, foto pengurus PR, dan filter Sub.",
      href: "/admin/pc-pr",
      icon: Building2,
      tag: `${stats.cabangCount} PC`,
    },
    {
      title: "Profil Organisasi",
      desc: "Sunting sejarah, linimasa, visi, misi, dan kontak sekretariat.",
      href: "/admin/profil",
      icon: FileText,
      tag: "Identitas",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5 sm:space-y-7">
      {/* =========================================================
          1. BANNER SAMBUTAN (RINGKAS DI MOBILE, LEGA DI DESKTOP)
         ========================================================= */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#0c4a6e] bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#0284c7] p-4 text-white shadow-[4px_4px_0px_#0c4a6e] sm:rounded-[30px] sm:border-[3px] sm:p-7 sm:shadow-[7px_7px_0px_#0c4a6e]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 -right-6 opacity-20 sm:-top-8 sm:-right-8"
        >
          <AsteriskOrnament
            className="h-24 w-24 sm:h-36 sm:w-36"
            variant="white"
            speed="slow"
          />
        </div>

        <div className="relative z-10 max-w-2xl space-y-2 sm:space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0c4a6e] bg-brand-mint px-2.5 py-0.5 text-[10px] font-black text-[#0c4a6e] sm:border-2 sm:px-3.5 sm:py-1 sm:text-xs">
            <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Sesi Admin Aktif • Live Sync</span>
          </span>
          <h2 className="text-lg font-black leading-snug sm:text-2xl lg:text-3xl">
            Halo, {admin.name}
          </h2>
          <p className="text-xs font-medium leading-relaxed text-sky-100 sm:text-sm">
            Setiap perubahan yang disimpan di panel ini langsung tampil secara otomatis di seluruh halaman Portal PD IPM Pemalang.
          </p>
        </div>
      </section>

      {/* =========================================================
          2. RINGKASAN STATISTIK — GRID 2×2 PROPORSIONAL DI MOBILE
         ========================================================= */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-black tracking-tight text-[#0c4a6e] sm:text-lg">
            Ringkasan Data
          </h3>
          <span className="rounded-full border border-sky-200 bg-white px-3 py-1 text-[11px] font-extrabold text-[#0c4a6e] shadow-2xs">
            Periode 2025–2027
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {statCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
              >
                <Link
                  href={card.href}
                  className={`group flex h-full flex-col justify-between rounded-2xl border-2 border-[#0c4a6e] p-3.5 shadow-[3px_3px_0px_#0c4a6e] transition-all hover:bg-brand-ice/40 hover:shadow-[5px_5px_0px_#0c4a6e] sm:rounded-[26px] sm:p-5 sm:shadow-[5px_5px_0px_#0c4a6e] ${card.cardBg}`}
                >
                  {/* Baris Atas: Ikon + Badge Pill Kecil */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#0c4a6e]/20 sm:h-11 sm:w-11 sm:rounded-2xl ${card.iconBg}`}
                    >
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-black sm:px-2.5 sm:text-[11px] ${card.badgeBg}`}
                    >
                      {card.badge}
                    </span>
                  </div>

                  {/* Baris Bawah: Label + Angka Besar */}
                  <div className="mt-3.5 sm:mt-4">
                    <p className="truncate text-[11px] font-bold text-slate-500 sm:text-xs">
                      {card.label}
                    </p>
                    <div className="mt-0.5 flex items-baseline justify-between gap-1">
                      <p className="text-2xl font-black tracking-tight text-[#0c4a6e] sm:text-3xl">
                        {card.value}
                      </p>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-blue sm:h-4 sm:w-4" />
                    </div>
                    <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-400 sm:text-xs">
                      {card.sub}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          3. GRAFIK DISTRIBUSI KONTEN AKTIF (CLEAN MOBILE CHART CARD)
         ========================================================= */}
      <section className="rounded-3xl border-2 border-[#0c4a6e] bg-white p-4 shadow-[4px_4px_0px_#0c4a6e] sm:rounded-[28px] sm:p-6 sm:shadow-[5px_5px_0px_#0c4a6e]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-ice text-[#0369a1]">
              <BarChart3 className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-black text-[#0c4a6e] sm:text-base">
                Distribusi Konten Live
              </h3>
              <p className="text-[11px] font-semibold text-slate-500">
                Perbandingan jumlah data aktif per modul
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-brand-mint-light px-2.5 py-1 text-[10px] font-black text-emerald-900 sm:text-xs">
            <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Tersinkron</span>
          </span>
        </div>

        {/* Grafik Batang Kapsul Vertikal */}
        <div className="mt-5 grid grid-cols-6 items-end gap-2.5 pt-2 sm:gap-5">
          {chartItems.map((bar, i) => {
            const heightPct = Math.max(
              Math.round((bar.count / maxCount) * 100),
              18
            );
            return (
              <div
                key={bar.label}
                className="flex flex-col items-center gap-1.5"
              >
                <span className="text-[11px] font-black text-[#0c4a6e] sm:text-xs">
                  {bar.count}
                </span>

                <div className="flex h-28 w-full max-w-[44px] items-end rounded-2xl bg-sky-50/90 p-1 sm:h-32 sm:max-w-[52px]">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{
                      duration: 0.55,
                      delay: i * 0.06,
                      ease: "easeOut",
                    }}
                    className={`w-full rounded-xl bg-gradient-to-t ${bar.color}`}
                  />
                </div>

                <span className="text-[10px] font-extrabold text-slate-600 sm:text-xs">
                  {bar.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          4. MODUL PENGELOLAAN KONTEN (RINGKAS HORIZONTAL DI MOBILE)
         ========================================================= */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-black tracking-tight text-[#0c4a6e] sm:text-lg">
            Modul Pengelolaan
          </h3>
          <span className="text-[11px] font-extrabold text-brand-blue sm:text-xs">
            6 Modul Aktif
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <motion.div
                key={mod.href}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                transition={SPRING}
              >
                <Link
                  href={mod.href}
                  className="group flex h-full items-center gap-3.5 rounded-2xl border-2 border-[#0c4a6e] bg-white p-3.5 shadow-[3px_3px_0px_#0c4a6e] transition-colors hover:bg-brand-ice/50 sm:flex-col sm:items-start sm:justify-between sm:rounded-[26px] sm:p-5 sm:shadow-[5px_5px_0px_#0c4a6e]"
                >
                  <div className="flex w-full items-center gap-3.5 sm:block">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice text-[#0369a1] shadow-[2px_2px_0px_#0c4a6e]">
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1 sm:mt-4">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="truncate text-sm font-black text-[#0c4a6e] group-hover:text-brand-blue sm:text-base">
                          {mod.title}
                        </h4>
                        <span className="shrink-0 rounded-full bg-brand-ice px-2 py-0.5 text-[10px] font-black text-[#0369a1]">
                          {mod.tag}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] font-semibold leading-relaxed text-slate-500 sm:text-xs">
                        {mod.desc}
                      </p>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0c4a6e] sm:hidden" />
                  </div>

                  <div className="mt-4 hidden items-center gap-1 text-xs font-black text-brand-blue sm:flex">
                    <span>Kelola Modul</span>
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}