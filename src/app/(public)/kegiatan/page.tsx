import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicEvents } from "@/features/admin/cms-public";
import { EventsPageView } from "@/features/events/components/EventsPageView";

export const metadata: Metadata = {
  title: "Agenda & Kegiatan",
  description:
    "Jadwal kegiatan, perkaderan, kajian, dan agenda resmi PD IPM Kabupaten Pemalang Periode 2026–2028.",
  alternates: {
    canonical: "/kegiatan",
  },
  openGraph: {
    url: "/kegiatan",
    title: "Agenda & Kegiatan | PD IPM Pemalang",
    description:
      "Jadwal kegiatan, perkaderan, kajian, dan agenda resmi PD IPM Kabupaten Pemalang Periode 2026–2028.",
  },
};

async function LiveEventsContent() {
  const events = await getPublicEvents();
  return <EventsPageView initialEvents={events} />;
}

export default function KegiatanPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat Agenda Kegiatan PD IPM Pemalang...
        </div>
      }
    >
      <LiveEventsContent />
    </Suspense>
  );
}
