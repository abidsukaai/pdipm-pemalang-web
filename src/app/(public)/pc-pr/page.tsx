import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicBranches } from "@/features/admin/cms-public";
import { BranchesPageView } from "@/features/branches/components/BranchesPageView";

export const metadata: Metadata = {
  title: "Data PC & PR",
  description:
    "Direktori Pimpinan Cabang (PC) dan Pimpinan Ranting (PR) Ikatan Pelajar Muhammadiyah se-Kabupaten Pemalang.",
  alternates: {
    canonical: "/pc-pr",
  },
  openGraph: {
    url: "/pc-pr",
    title: "Data PC & PR | PD IPM Pemalang",
    description:
      "Direktori Pimpinan Cabang (PC) dan Pimpinan Ranting (PR) Ikatan Pelajar Muhammadiyah se-Kabupaten Pemalang.",
  },
};

async function LiveBranchesContent() {
  const branches = await getPublicBranches();
  return <BranchesPageView initialCabangList={branches} />;
}

export default function DataPcPrPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat Direktori PC &amp; PR Pemalang...
        </div>
      }
    >
      <LiveBranchesContent />
    </Suspense>
  );
}
