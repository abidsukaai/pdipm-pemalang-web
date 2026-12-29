import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicCmsStore } from "@/features/admin/cms-public";
import { OrganizationProfileView } from "@/features/profile/components/OrganizationProfileView";

export const metadata: Metadata = {
  title: "Profil Organisasi",
  description:
    "Sejarah singkat, visi, misi, nilai gerakan #PelajarHarmoni, dan informasi umum PD IPM Kabupaten Pemalang.",
  alternates: {
    canonical: "/profil/organisasi",
  },
  openGraph: {
    url: "/profil/organisasi",
    title: "Profil Organisasi | PD IPM Pemalang",
    description:
      "Sejarah singkat, visi, misi, nilai gerakan #PelajarHarmoni, dan informasi umum PD IPM Kabupaten Pemalang.",
  },
};

async function LiveOrganizationProfile() {
  const store = await getPublicCmsStore();
  return (
    <OrganizationProfileView
      initialProfile={store.profile}
      bidangCount={store.structure.bidangList.length}
    />
  );
}

export default function ProfilOrganisasiPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat Profil Organisasi PD IPM Pemalang...
        </div>
      }
    >
      <LiveOrganizationProfile />
    </Suspense>
  );
}
