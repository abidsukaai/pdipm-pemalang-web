"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  BookOpen,
  Target,
  History,
  MapPin,
  Mail,
  ArrowRight,
  Copy,
  Check,
  Users,
  Building2,
  Compass,
  Flag,
  X,
} from "lucide-react";
import {
  CoreValueItem,
  HistoryMilestone,
  ORGANIZATION_PROFILE,
} from "@/features/profile/data/organization-mock";
import { AsteriskOrnament } from "@/shared/components/ui/MotionOrnaments";

interface OrganizationProfileViewProps {
  initialProfile?: typeof ORGANIZATION_PROFILE;
  bidangCount?: number;
}

const SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 24,
};

export function OrganizationProfileView({
  initialProfile = ORGANIZATION_PROFILE,
  bidangCount = 8,
}: OrganizationProfileViewProps) {
  const profile = initialProfile;
  const milestones = profile.milestones ?? [];
  const missions = profile.missions ?? [];
  const coreValues = profile.coreValues ?? [];
  const historyIntro = profile.historyIntro ?? [];

  const [logoError, setLogoError] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState<number>(0);
  const [selectedValue, setSelectedValue] = useState<CoreValueItem | null>(
    null
  );

  useEffect(() => {
    setLogoError(false);
  }, [profile.logoPath]);

  const activeMilestone: HistoryMilestone | null =
    milestones[activeMilestoneIdx] ?? milestones[0] ?? null;

  const handleCopy = async (field: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <div className="w-full pb-10">
      {/* =========================================================
          1. HERO BANNER PROFIL ORGANISASI
         ========================================================= */}
      <section className="relative -mt-20 overflow-hidden bg-gradient-to-br from-[#0369a1] via-[#0284c7] to-[#38bdf8] pt-28 pb-20 text-white sm:pt-32 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="animate-footer-glow-primary absolute -top-20 -left-20 h-[26rem] w-[26rem] rounded-full bg-brand-mint/35 blur-[110px]" />
          <div className="animate-footer-glow-secondary absolute -bottom-24 right-0 h-[26rem] w-[26rem] rounded-full bg-sky-200/35 blur-[110px]" />
          <div
            className="absolute inset-0 opacity-12"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 right-6 opacity-25 sm:right-14"
        >
          <AsteriskOrnament
            className="h-24 w-24 sm:h-32 sm:w-32"
            variant="white"
            speed="slow"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl space-y-5"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-3.5 py-1 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Profil Organisasi</span>
              </span>
              <span className="rounded-full border border-white/40 bg-white/15 px-3.5 py-1 text-xs font-extrabold text-white backdrop-blur-md">
                {profile.period}
              </span>
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Mengenal Lebih Dekat{" "}
              <span className="bg-gradient-to-r from-white via-sky-100 to-brand-mint bg-clip-text text-transparent">
                {profile.shortName}
              </span>
            </h1>

            <p className="text-sm font-semibold leading-relaxed text-sky-50 sm:text-base">
              {profile.officialName} — wadah gerakan pelajar Islam berkemajuan yang menumbuhkan ilmu, akhlak, dan kolaborasi nyata di Kabupaten Pemalang.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {[
                { label: "Identitas", href: "#identitas" },
                { label: "Sejarah Singkat", href: "#sejarah" },
                { label: "Visi & Misi", href: "#visi-misi" },
                { label: "Nilai Gerakan", href: "#nilai" },
              ].map((nav) => (
                <motion.a
                  key={nav.href}
                  href={nav.href}
                  whileHover={{ y: -2, scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING}
                  className="rounded-full border border-white/40 bg-white/15 px-4 py-1.5 text-xs font-extrabold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#0c4a6e]"
                >
                  {nav.label}
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-0 w-full overflow-hidden leading-none">
          <svg
            className="block h-10 w-full sm:h-14"
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              fill="#f8fafc"
              d="M0,45 C360,105 1080,-5 1440,55 L1440,100 L0,100 Z"
            />
          </svg>
        </div>
      </section>

      {/* =========================================================
          2. IDENTITAS & INFORMASI UMUM
         ========================================================= */}
      <section
        id="identitas"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-12 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5"
          >
            <div className="relative h-full">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-3xl border-2 border-[#0c4a6e] bg-gradient-to-br from-brand-mint to-brand-sky"
              />
              <div className="relative flex h-full flex-col items-center justify-between rounded-3xl border-[3px] border-[#0c4a6e] bg-white p-7 text-center shadow-sm">
                <div className="flex w-full items-center justify-between">
                  <span className="rounded-full border border-sky-200 bg-brand-ice px-3 py-1 text-[11px] font-extrabold text-brand-blue-deep">
                    Identitas Resmi
                  </span>
                  <AsteriskOrnament
                    className="h-7 w-7"
                    variant="gradient"
                    speed="slow"
                  />
                </div>

                <motion.div
                  whileHover={{ scale: 1.07, rotate: 2 }}
                  transition={SPRING}
                  className="my-6 flex h-36 w-36 items-center justify-center rounded-3xl border-2 border-sky-100 bg-gradient-to-br from-brand-ice to-brand-mint-light/50 p-4 shadow-inner"
                >
                  {profile.logoPath && !logoError ? (
                    <img
                      src={profile.logoPath}
                      alt="Logo Resmi PD IPM Pemalang"
                      onError={() => setLogoError(true)}
                      className="h-full w-full object-contain drop-shadow-sm"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <AsteriskOrnament className="h-16 w-16" variant="gradient" />
                      <span className="text-[10px] font-extrabold text-brand-blue-deep">
                        logo-ipm.png
                      </span>
                    </div>
                  )}
                </motion.div>

                <div className="w-full space-y-2">
                  <h2 className="text-xl font-black text-[#0c4a6e]">
                    {profile.shortName}
                  </h2>
                  <div className="rounded-2xl border-2 border-[#0c4a6e] bg-[#0369a1] px-4 py-3 text-white">
                    <p className="text-sm font-black italic">
                      “{profile.motto}”
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-sky-100">
                      {profile.mottoMeaning}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="flex flex-col justify-between rounded-3xl border-2 border-sky-100 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7"
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-sky-light px-3.5 py-1 text-xs font-extrabold text-brand-blue-deep">
                <Building2 className="h-3.5 w-3.5" />
                <span>Informasi Umum</span>
              </div>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-[#0c4a6e]">
                Profil Singkat Organisasi
              </h2>

              <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-sky-100 bg-brand-ice/60 p-4">
                  <dt className="text-[11px] font-extrabold uppercase tracking-wider text-brand-blue">
                    Nama Lengkap
                  </dt>
                  <dd className="mt-1 text-sm font-extrabold text-[#0c4a6e]">
                    {profile.officialName}
                  </dd>
                </div>

                <div className="rounded-2xl border border-sky-100 bg-brand-ice/60 p-4">
                  <dt className="text-[11px] font-extrabold uppercase tracking-wider text-brand-blue">
                    Periode &amp; Tagline
                  </dt>
                  <dd className="mt-1 flex flex-wrap items-center gap-2 text-sm font-extrabold text-[#0c4a6e]">
                    <span>{profile.period}</span>
                    <span className="rounded-full bg-brand-mint px-2.5 py-0.5 text-[11px] font-black text-[#0c4a6e]">
                      {profile.tagline}
                    </span>
                  </dd>
                </div>

                <div className="rounded-2xl border border-sky-100 bg-brand-ice/60 p-4">
                  <dt className="text-[11px] font-extrabold uppercase tracking-wider text-brand-blue">
                    Milad IPM Nasional
                  </dt>
                  <dd className="mt-1 text-sm font-extrabold text-[#0c4a6e]">
                    {profile.foundedNational}
                  </dd>
                </div>

                <div className="rounded-2xl border border-sky-100 bg-brand-ice/60 p-4">
                  <dt className="text-[11px] font-extrabold uppercase tracking-wider text-brand-blue">
                    Bidang Gerakan
                  </dt>
                  <dd className="mt-1 text-sm font-extrabold text-[#0c4a6e]">
                    {bidangCount} Bidang Aktif (Organisasi s.d. LH)
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING}
                onClick={() => handleCopy("address", profile.address)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-[#0c4a6e] bg-brand-ice px-4 py-3 text-left shadow-[3px_3px_0px_#0c4a6e]"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase text-brand-blue">
                      Sekretariat
                    </p>
                    <p className="truncate text-xs font-extrabold text-[#0c4a6e]">
                      {profile.address}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-lg border border-sky-200 bg-white p-1.5 text-[#0c4a6e]">
                  {copiedField === "address" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING}
                onClick={() => handleCopy("email", profile.email)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 border-[#0c4a6e] bg-brand-mint-light/70 px-4 py-3 text-left shadow-[3px_3px_0px_#0c4a6e]"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase text-emerald-700">
                      Email Resmi
                    </p>
                    <p className="truncate text-xs font-extrabold text-[#0c4a6e]">
                      {profile.email}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-lg border border-emerald-200 bg-white p-1.5 text-[#0c4a6e]">
                  {copiedField === "email" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          3. SEJARAH SINGKAT & LINIMASA INTERAKTIF
         ========================================================= */}
      <section
        id="sejarah"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="space-y-4 lg:col-span-6"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-mint-light px-3.5 py-1 text-xs font-extrabold text-emerald-800">
              <History className="h-3.5 w-3.5" />
              <span>Jejak Langkah</span>
            </span>
            <h2 className="text-2xl font-black tracking-tight text-[#0c4a6e] sm:text-3xl">
              Sejarah Singkat {profile.shortName}
            </h2>

            <div className="space-y-3.5 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
              {historyIntro.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl border-[3px] border-[#0c4a6e] bg-[#0c4a6e] p-6 text-white shadow-[8px_8px_0px_#38bdf8] sm:p-7">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wider text-brand-mint">
                    Linimasa Gerakan
                  </p>
                  <h3 className="text-lg font-black text-white">
                    Tahap Perkembangan IPM Pemalang
                  </h3>
                </div>
                <AsteriskOrnament
                  className="h-9 w-9"
                  variant="solid-mint"
                  reverse
                />
              </div>

              {milestones.length > 0 && activeMilestone ? (
                <>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {milestones.map((item, idx) => {
                      const isActive = idx === activeMilestoneIdx;
                      return (
                        <motion.button
                          key={item.id || `milestone-${idx}`}
                          type="button"
                          onClick={() => setActiveMilestoneIdx(idx)}
                          whileHover={{ y: -2, scale: 1.02 }}
                          whileTap={{ scale: 0.95 }}
                          transition={SPRING}
                          className={`cursor-pointer rounded-2xl border-2 px-3 py-2.5 text-left text-xs font-extrabold transition-all ${
                            isActive
                              ? "border-[#0c4a6e] bg-brand-mint text-[#0c4a6e] shadow-[3px_3px_0px_#38bdf8]"
                              : "border-white/25 bg-white/10 text-sky-100 hover:bg-white/20"
                          }`}
                        >
                          {item.era}
                        </motion.button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={
                        activeMilestone.id ||
                        `milestone-active-${activeMilestoneIdx}`
                      }
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={SPRING}
                      className="mt-5 space-y-3 rounded-2xl border-2 border-white/20 bg-white/10 p-5"
                    >
                      <span className="inline-block rounded-full bg-brand-sky px-3 py-0.5 text-[11px] font-black text-[#0c4a6e]">
                        {activeMilestone.era}
                      </span>
                      <h4 className="text-lg font-black leading-snug text-white">
                        {activeMilestone.title}
                      </h4>
                      <p className="text-sm font-medium leading-relaxed text-sky-50">
                        {activeMilestone.summary}
                      </p>
                      {activeMilestone.highlight && (
                        <div className="rounded-xl border border-brand-mint/40 bg-[#082f49]/70 px-3.5 py-2.5 text-xs font-bold text-brand-mint">
                          Sorotan: {activeMilestone.highlight}
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </>
              ) : (
                <p className="rounded-2xl border border-white/20 bg-white/10 p-5 text-sm font-semibold text-sky-100">
                  Belum ada data linimasa yang ditambahkan.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          4. VISI & MISI PERIODE
         ========================================================= */}
      <section
        id="visi-misi"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-sky-light px-3.5 py-1 text-xs font-extrabold text-brand-blue-deep">
              <Target className="h-3.5 w-3.5" />
              <span>Arah Gerakan</span>
            </span>
            <h2 className="mt-2.5 text-2xl font-black tracking-tight text-[#0c4a6e] sm:text-3xl">
              Visi &amp; Misi {profile.period}
            </h2>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="relative mb-10"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-3xl border-2 border-[#0c4a6e] bg-brand-mint"
          />
          <div className="relative overflow-hidden rounded-3xl border-[3px] border-[#0c4a6e] bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#0ea5e9] p-7 text-white sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 -right-8 opacity-20"
            >
              <AsteriskOrnament className="h-32 w-32" variant="white" />
            </div>

            <div className="relative z-10 max-w-4xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-4 py-1 text-xs font-black uppercase tracking-wider text-[#0c4a6e]">
                <Flag className="h-3.5 w-3.5" />
                <span>Visi Organisasi</span>
              </span>
              <p className="text-xl font-black leading-relaxed tracking-tight sm:text-2xl lg:text-3xl">
                “{profile.vision}”
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {missions.map((mission, idx) => {
            const badgeColor =
              mission.accent === "mint"
                ? "bg-brand-mint text-[#0c4a6e]"
                : mission.accent === "sky"
                ? "bg-brand-sky text-[#0c4a6e]"
                : "bg-[#0369a1] text-white";

            return (
              <motion.div
                key={mission.number || `mission-${idx}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -5, scale: 1.015 }}
                className="flex items-start gap-4 rounded-3xl border-2 border-[#0c4a6e] bg-white p-6 shadow-[5px_5px_0px_#0c4a6e]"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] text-lg font-black ${badgeColor}`}
                >
                  {mission.number || String(idx + 1).padStart(2, "0")}
                </div>
                <div>
                  <h3 className="text-base font-black text-[#0c4a6e] sm:text-lg">
                    {mission.title}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-600">
                    {mission.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          5. NILAI GERAKAN (KLIK POP-UP) & CTA KE STRUKTUR PDIPM
         ========================================================= */}
      <section
        id="nilai"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8"
      >
        <div className="mb-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-brand-ice px-3.5 py-1 text-xs font-extrabold text-brand-blue">
            <Compass className="h-3.5 w-3.5 text-brand-mint" />
            <span>Karakter Kader</span>
          </span>
          <h2 className="mt-2.5 text-2xl font-black tracking-tight text-[#0c4a6e] sm:text-3xl">
            Nilai Utama {profile.tagline}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {coreValues.map((val, idx) => (
            <motion.button
              key={val.id || `value-${idx}`}
              type="button"
              onClick={() => setSelectedValue(val)}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className="group cursor-pointer rounded-3xl border-2 border-sky-200 bg-gradient-to-br from-white to-brand-ice p-6 text-left shadow-sm transition-all hover:border-[#0c4a6e] hover:shadow-[5px_5px_0px_#0c4a6e]"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#0c4a6e] bg-brand-mint text-[#0c4a6e]">
                  <BookOpen className="h-5 w-5" />
                </span>
                <span className="text-xs font-extrabold text-brand-blue group-hover:underline">
                  Lihat detail →
                </span>
              </div>
              <h3 className="mt-4 text-lg font-black text-[#0c4a6e]">
                {val.title}
              </h3>
              <p className="mt-1.5 text-sm font-medium text-slate-600">
                {val.shortDesc}
              </p>
            </motion.button>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl border-[3px] border-[#0c4a6e] bg-gradient-to-r from-[#e0f2fe] via-[#f0f9ff] to-[#dcfce7] p-7 shadow-[6px_6px_0px_#0c4a6e] sm:flex-row sm:items-center sm:p-9"
        >
          <div className="space-y-1.5">
            <span className="inline-block rounded-full bg-[#0c4a6e] px-3 py-1 text-[11px] font-black text-brand-mint">
              Kenali Pengurus Kami
            </span>
            <h3 className="text-xl font-black text-[#0c4a6e] sm:text-2xl">
              Lihat Bagan Lengkap Struktur Pimpinan Daerah
            </h3>
            <p className="text-sm font-semibold text-slate-600">
              Mulai dari Ketua Umum, Sekretaris Umum, Bendahara 1 &amp; 2, hingga {bidangCount} Bidang aktif {profile.shortName}.
            </p>
          </div>

          <motion.div
            whileHover={{ y: -3, scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING}
            className="shrink-0"
          >
            <Link
              href="/profil/struktur"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-6 py-3.5 text-sm font-black text-white shadow-[4px_4px_0px_#0c4a6e] transition-colors hover:bg-[#0369a1]"
            >
              <Users className="h-4 w-4 text-brand-mint" />
              <span>Buka Struktur PDIPM</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* POP-UP DETAIL NILAI GERAKAN */}
      <AnimatePresence>
        {selectedValue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedValue(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-3xl border-[3px] border-[#0c4a6e] bg-white shadow-[8px_8px_0px_#0c4a6e]"
            >
              <div className="flex items-start justify-between gap-3 bg-[#0369a1] p-5 text-white">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-brand-mint">
                    Nilai {profile.tagline}
                  </span>
                  <h3 className="mt-1 text-lg font-black">
                    {selectedValue.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedValue(null)}
                  aria-label="Tutup popup nilai"
                  className="cursor-pointer rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-6">
                <p className="text-sm font-semibold leading-relaxed text-slate-700">
                  {selectedValue.detail}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}