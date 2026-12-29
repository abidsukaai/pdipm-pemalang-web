import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/features/auth/session";
import { contentService } from "@/features/admin/content.service";
import { LibraryManager } from "@/features/library/components/LibraryManager";

async function AdminLibraryContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/login");
  }

  const initialItems = await contentService.getSection("library");

  return <LibraryManager initialItems={initialItems} roleLabel="Admin Utama" />;
}

export default function AdminPerpustakaanPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-3xl border-2 border-sky-200 bg-white" />
      }
    >
      <AdminLibraryContent />
    </Suspense>
  );
}
