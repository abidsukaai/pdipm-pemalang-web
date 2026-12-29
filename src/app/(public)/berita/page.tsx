import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicNews } from "@/features/admin/cms-public";
import { NewsPageView } from "@/features/news/components/NewsPageView";

export const metadata: Metadata = {
  title: "Berita & Opini",
  description:
    "Publikasi berita daerah, opini pelajar, dan rilis pers resmi PD IPM Kabupaten Pemalang.",
  alternates: {
    canonical: "/berita",
  },
  openGraph: {
    url: "/berita",
    title: "Berita & Opini | PD IPM Pemalang",
    description:
      "Publikasi berita daerah, opini pelajar, dan rilis pers resmi PD IPM Kabupaten Pemalang.",
  },
};

async function LiveNewsContent() {
  const articles = await getPublicNews();
  return <NewsPageView initialArticles={articles} />;
}

export default function BeritaPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat Berita &amp; Opini PD IPM Pemalang...
        </div>
      }
    >
      <LiveNewsContent />
    </Suspense>
  );
}
