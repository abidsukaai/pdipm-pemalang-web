import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicStructure } from "@/features/admin/cms-public";
import { StructurePageView } from "@/features/profile/components/StructurePageView";

export const metadata: Metadata = {
  title: "Struktur Pimpinan Daerah",
  description:
    "Susunan Pimpinan Harian dan 8 Bidang PD IPM Kabupaten Pemalang Periode 2026–2028.",
  alternates: {
    canonical: "/profil/struktur",
  },
  openGraph: {
    url: "/profil/struktur",
    title: "Struktur Pimpinan Daerah | PD IPM Pemalang",
    description:
      "Susunan Pimpinan Harian dan 8 Bidang PD IPM Kabupaten Pemalang Periode 2026–2028.",
  },
};

async function LiveStructureContent() {
  const structure = await getPublicStructure();
  return (
    <StructurePageView
      initialPimpinanHarian={structure.pimpinanHarian}
      initialBidangList={structure.bidangList}
    />
  );
}

export default function StrukturPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat Struktur Pimpinan Daerah PD IPM Pemalang...
        </div>
      }
    >
      <LiveStructureContent />
    </Suspense>
  );
}
