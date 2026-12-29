import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicLibrary } from "@/features/admin/cms-public";
import { slugToCategory } from "@/features/library/data/library-mock";
import { LibraryPageView } from "@/features/library/components/LibraryPageView";

export const metadata: Metadata = {
  title: "Perpustakaan Digital",
  description:
    "Koleksi E-book, Karya Ilmiah, Novel, Cerpen, Puisi, Artikel, dan Opini pelajar PD IPM Kabupaten Pemalang Periode 2026–2028.",
  alternates: {
    canonical: "/perpustakaan",
  },
  openGraph: {
    url: "/perpustakaan",
    title: "Perpustakaan Digital | PD IPM Pemalang",
    description:
      "Koleksi E-book, Karya Ilmiah, Novel, Cerpen, Puisi, Artikel, dan Opini pelajar PD IPM Kabupaten Pemalang.",
  },
};

interface PerpustakaanPageProps {
  searchParams: Promise<{ kategori?: string | string[] }>;
}

async function LiveLibraryContent({ searchParams }: PerpustakaanPageProps) {
  const [resolvedParams, items] = await Promise.all([
    searchParams,
    getPublicLibrary(),
  ]);

  const rawKategori = Array.isArray(resolvedParams?.kategori)
    ? resolvedParams.kategori[0]
    : resolvedParams?.kategori;
  const initialCategory = slugToCategory(rawKategori);

  return (
    <LibraryPageView
      initialItems={items}
      initialCategory={initialCategory}
    />
  );
}

export default function PerpustakaanPage(props: PerpustakaanPageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat Perpustakaan Digital PD IPM Pemalang...
        </div>
      }
    >
      <LiveLibraryContent {...props} />
    </Suspense>
  );
}
