"use client";

import { useState, useEffect } from "react";
import { MapPin, Mail } from "lucide-react";
import { NAV_LINKS, SITE_CONFIG } from "@/shared/config/site";
import {
  PopBadge,
  PopInteractiveRow,
  PopLink,
  PopSocialIcon,
} from "@/shared/components/ui/InteractivePop";

export function Footer() {
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="relative mt-16 text-white font-bold">
      {/* Gelombang Berlapis Bergerak di Atas Footer */}
      <div className="relative w-full overflow-hidden leading-none">
        {/* Layer 1: Gelombang Hijau Muda */}
        <svg
          className="animate-wave-slow block h-14 w-[200%] sm:h-20"
          viewBox="0 0 2880 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            fill="#4ade80"
            fillOpacity="0.85"
            d="M0,55 C360,115 1080,-5 1440,55 C1800,115 2520,-5 2880,55 L2880,120 L0,120 Z"
          />
        </svg>

        {/* Layer 2: Gelombang Biru Muda */}
        <svg
          className="animate-wave-medium absolute bottom-0 left-0 block h-14 w-[200%] sm:h-20"
          viewBox="0 0 2880 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            fill="#38bdf8"
            fillOpacity="0.9"
            d="M0,70 C420,10 1020,120 1440,70 C1860,10 2460,120 2880,70 L2880,120 L0,120 Z"
          />
        </svg>

        {/* Layer 3: Gelombang Biru Utama (menyatu mulus dengan footer) */}
        <svg
          className="animate-wave-fast absolute bottom-0 left-0 block h-12 w-[200%] sm:h-16"
          viewBox="0 0 2880 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            fill="#0369a1"
            d="M0,65 C360,120 1080,10 1440,65 C1800,120 2520,10 2880,65 L2880,120 L0,120 Z"
          />
        </svg>
      </div>

      {/* Badan Footer: Full Biru Solid + Animasi Glow Diagonal */}
      <div className="relative bg-[#0369a1] text-white">
        {/* Wadah Animasi Glow (Kiri Atas -> Kanan Bawah) tanpa memotong Pop-Up */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Glow 1: Pendaran Biru Muda Cerah */}
          <div
            className="animate-footer-glow-primary absolute top-0 left-0 h-[28rem] w-[28rem] rounded-full blur-[95px]"
            style={{
              background:
                "radial-gradient(circle, rgba(56, 189, 248, 0.72) 0%, rgba(74, 222, 128, 0.28) 45%, transparent 72%)",
            }}
          />

          {/* Glow 2: Pendaran Hijau Muda & Biru Muda Susulan agar Transisi Mulus */}
          <div
            className="animate-footer-glow-secondary absolute top-0 left-0 h-[26rem] w-[26rem] rounded-full blur-[100px]"
            style={{
              background:
                "radial-gradient(circle, rgba(74, 222, 128, 0.45) 0%, rgba(56, 189, 248, 0.45) 45%, transparent 72%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Kolom Kiri: Identitas, Lencana Pop-Up, & Tombol Bulat Kaca */}
            <div className="lg:col-span-5 space-y-5">
              {/* Lencana Kaca Interaktif (Klik untuk Pop-Up) */}
              <div className="flex flex-wrap items-center gap-2.5">
                <PopBadge
                  label="#PelajarHarmoni"
                  popupTitle="Tagline PD IPM Pemalang"
                  popupText="Pelajar Harmoni — menyatukan semangat keilmuan, akhlak, dan kolaborasi kreatif demi kemajuan pelajar Kabupaten Pemalang."
                />
                <PopBadge
                  label={SITE_CONFIG.period}
                  popupTitle="Periode Kepengurusan"
                  popupText="Pimpinan Daerah Ikatan Pelajar Muhammadiyah Kabupaten Pemalang masa jabatan 2025–2027."
                />
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {SITE_CONFIG.name}
              </h2>

              <p className="max-w-md text-sm font-bold leading-relaxed text-white">
                {SITE_CONFIG.fullName}. Wadah gerakan Pelajar Harmoni yang mendorong kolaborasi, literasi, dan karya nyata pelajar di Kabupaten Pemalang.
              </p>

              {/* Tombol Ikon Bulat Kaca Pop-Up (Instagram, TikTok, YouTube) */}
              <div className="flex items-center gap-4 pt-2">
                <PopSocialIcon
                  platform="Instagram"
                  handle="@pd.ipmpemalang"
                  href={SITE_CONFIG.instagram}
                  description="Ikuti dokumentasi kegiatan, poster kajian, dan update harian PD IPM Pemalang."
                  tone="sky"
                  icon={
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  }
                />

                <PopSocialIcon
                  platform="TikTok"
                  handle="@pdipmpemalang"
                  href={SITE_CONFIG.tiktok}
                  description="Tonton konten kreatif, recap kegiatan, dan dakwah ringan pelajar Pemalang."
                  tone="mint"
                  icon={
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                    </svg>
                  }
                />

                <PopSocialIcon
                  platform="YouTube"
                  handle="PD IPM Pemalang"
                  href={SITE_CONFIG.youtube}
                  description="Saksikan video liputan lengkap, podcast pelajar, dan dokumentasi resmi."
                  tone="gold"
                  icon={
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                      <path d="m10 15 5-3-5-3z" />
                    </svg>
                  }
                />
              </div>
            </div>

            {/* Kolom Tengah: Navigasi Halaman dengan Efek Pop-Up Teks */}
            <div className="lg:col-span-3">
              <div className="flex items-center gap-2.5 mb-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Halaman
                </h3>
                <span className="h-1 w-10 rounded-full bg-gradient-to-r from-brand-mint to-brand-sky" />
              </div>
              <ul className="space-y-2.5 text-sm font-bold">
                {NAV_LINKS.map((item) => {
                  const targetHref =
                    item.href === "/profil" ? "/profil/organisasi" : item.href;

                  return (
                    <li key={item.href}>
                      <PopLink
                        href={targetHref}
                        className="inline-block border-b border-dashed border-white/40 pb-1 text-white transition-colors hover:border-brand-mint hover:text-brand-mint"
                      >
                        {item.label}
                      </PopLink>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Kolom Kanan: Sekretariat & Kontak (Klik untuk Pop-Up Salin/Kirim) */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2.5 mb-4">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Sekretariat & Kontak
                </h3>
                <span className="h-1 w-10 rounded-full bg-gradient-to-r from-brand-mint to-brand-sky" />
              </div>
              <div className="space-y-3">
                <PopInteractiveRow
                  icon={<MapPin className="h-4 w-4" />}
                  label="Alamat Sekretariat"
                  value={SITE_CONFIG.address}
                  copyText={SITE_CONFIG.address}
                />

                <PopInteractiveRow
                  icon={<Mail className="h-4 w-4" />}
                  label="Email Resmi"
                  value={SITE_CONFIG.email}
                  copyText={SITE_CONFIG.email}
                  actionHref={`mailto:${SITE_CONFIG.email}`}
                  actionLabel="Kirim Email"
                />
              </div>
            </div>
          </div>

          {/* Baris Bawah Copyright */}
          <div className="mt-12 border-t border-white/25 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-bold text-white">
            <p>
              © {currentYear} {SITE_CONFIG.name}. Hak cipta dilindungi undang-undang.
            </p>
            <p className="italic text-white">
              Nuun Walqolami Wamaa Yasthuruun
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}