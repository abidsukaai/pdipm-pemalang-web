import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/features/auth/session";
import { contentRepository } from "@/features/admin/content.repository";
import {
  AdminOverviewStats,
  AdminOverviewView,
} from "@/features/admin/components/AdminOverviewView";

export const metadata: Metadata = {
  title: "Dashboard Admin | PD IPM Pemalang",
  description: "Panel pengelolaan konten resmi PD IPM Kabupaten Pemalang.",
};

async function AdminDashboardContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/login");
  }

  const store = await contentRepository.readStore();
  const stats: AdminOverviewStats = {
    newsCount: store.news.length,
    eventsCount: store.events.length,
    upcomingEventsCount: store.events.filter(
      (e) => e.status === "UPCOMING" || e.status === "ONGOING"
    ).length,
    galleryCount: store.gallery.photos.length,
    cabangCount: store.branches.length,
    rantingCount: store.branches.reduce((sum, pc) => sum + pc.rantings.length, 0),
    bidangCount: store.structure.bidangList.length,
  };

  return <AdminOverviewView admin={admin} stats={stats} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm font-bold text-[#0c4a6e]">
          Menyiapkan ringkasan dashboard...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}