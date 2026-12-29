import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicGallery } from "@/features/admin/cms-public";
import { GalleryPageView } from "@/features/gallery/components/GalleryPageView";

export const metadata: Metadata = {
  title: "Galeri Dokumentasi",
  description:
    "Dokumentasi foto dan arsip visual kegiatan PD IPM Kabupaten Pemalang.",
  alternates: {
    canonical: "/galeri",
  },
  openGraph: {
    url: "/galeri",
    title: "Galeri Dokumentasi | PD IPM Pemalang",
    description:
      "Dokumentasi foto dan arsip visual kegiatan PD IPM Kabupaten Pemalang.",
  },
};

async function LiveGalleryContent() {
  const gallery = await getPublicGallery();
  return (
    <GalleryPageView
      initialPhotos={gallery.photos}
      initialDriveUrl={gallery.driveUrl}
    />
  );
}

export default function GaleriPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm font-black text-[#0c4a6e]">
          Memuat Galeri Dokumentasi PD IPM Pemalang...
        </div>
      }
    >
      <LiveGalleryContent />
    </Suspense>
  );
}
