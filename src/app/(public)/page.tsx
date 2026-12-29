import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicCmsStore } from "@/features/admin/cms-public";
import { HeroAndGreeting } from "@/features/home/components/HeroAndGreeting";
import { HomeHighlights } from "@/features/home/components/HomeHighlights";
import { HomeEventItem, HomeStatItem } from "@/features/home/data/home-mock";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
  },
};

async function LiveHomeContent() {
  const store = await getPublicCmsStore();

  const cabangCount = store.branches.length;
  const rantingCount = store.branches.reduce(
    (sum, pc) => sum + pc.rantings.length,
    0
  );
  const bidangCount = store.structure.bidangList.length;

  const liveStats: HomeStatItem[] = [
    {
      value: String(bidangCount),
      label: "Bidang Aktif",
      detail: `Terdiri dari ${bidangCount} bidang strategis gerakan pelajar yang aktif mengawal program PD IPM Kabupaten Pemalang.`,
    },
    {
      value: String(cabangCount),
      label: "Pimpinan Cabang",
      detail: `Menghimpun ${cabangCount} Pimpinan Cabang (PC) aktif yang tersebar di Sub Timur, Sub Tengah, dan Sub Selatan Kabupaten Pemalang.`,
    },
    {
      value: `${rantingCount}+`,
      label: "Pimpinan Ranting",
      detail: `Menaungi ${rantingCount} Pimpinan Ranting (PR) basis sekolah/madrasah dan desa/kelurahan di seluruh Kabupaten Pemalang.`,
    },
  ];

  // Prioritaskan agenda yang Akan Datang / Sedang Berlangsung, maksimal 3 kartu
  const prioritizedEvents = [
    ...store.events.filter(
      (e) => e.status === "ONGOING" || e.status === "UPCOMING"
    ),
    ...store.events.filter((e) => e.status === "COMPLETED"),
  ].slice(0, 3);

  const liveEvents: HomeEventItem[] = prioritizedEvents.map((e) => ({
    id: e.id,
    slug: e.slug,
    title: e.title,
    category: e.bidang,
    dayNumber: e.dayNumber,
    monthShort: e.monthShort,
    dateLabel: e.dateLabel,
    location: e.location,
    accent: e.accent,
  }));

  const featuredNews = store.news.find((n) => n.featured) ?? store.news[0];
  const liveArticles = featuredNews
    ? [featuredNews, ...store.news.filter((n) => n.id !== featuredNews.id)].slice(
        0,
        3
      )
    : [];

  // Prioritaskan foto galeri asli agar Cuplikan Galeri Beranda tidak didominasi kartu kosong
  const galleryWithPhotos = store.gallery.photos.filter((p) =>
    Boolean(p.imageUrl?.trim())
  );
  const liveGallery = (
    galleryWithPhotos.length > 0 ? galleryWithPhotos : store.gallery.photos
  ).slice(0, 4);

  const ketum = store.structure.pimpinanHarian.ketuaUmum;

  return (
    <div className="w-full">
      <HeroAndGreeting
        period={store.profile.period}
        tagline={store.profile.tagline}
        initialStats={liveStats}
        initialChairman={{
          name: ketum.name,
          photoPath: ketum.photoPath,
          roleBadge: ketum.roleTitle,
          periodBadge: ketum.period,
          hashtag: store.profile.tagline,
          stickerTop: store.profile.greetingStickerTop,
          introText: store.profile.greetingIntro,
          quoteText: store.profile.greetingQuote,
          pillars: store.profile.greetingPillars,
        }}
      />
      <HomeHighlights
        initialEvents={liveEvents}
        initialArticles={liveArticles}
        initialGallery={liveGallery}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="py-28 text-center text-sm font-black text-[#0c4a6e]">
          Memuat Portal Resmi PD IPM Kabupaten Pemalang...
        </div>
      }
    >
      <LiveHomeContent />
    </Suspense>
  );
}
