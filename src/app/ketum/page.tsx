import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/features/auth/session";
import { canAccessZone, getDefaultRouteForRole } from "@/shared/lib/rbac";
import { internalService } from "@/features/internal/internal.service";
import { InternalShell } from "@/features/internal/components/InternalShell";
import { KetumDashboardClient } from "@/features/internal/components/KetumDashboardClient";

async function KetumContent() {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (!canAccessZone(user.role, "ketum")) {
    redirect(getDefaultRouteForRole(user.role));
  }

  const overview = await internalService.getKetumOverview(user);

  return (
    <InternalShell
      user={user}
      title="Dashboard Ketua Umum"
      subtitle="Pemantauan menyeluruh Pimpinan Harian, 8 Bidang, dan Disposisi PD IPM Pemalang"
    >
      <KetumDashboardClient initialOverview={overview} />
    </InternalShell>
  );
}

export default function KetumPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4faff] p-8">
          <div className="mx-auto h-64 max-w-7xl animate-pulse rounded-3xl bg-white" />
        </div>
      }
    >
      <KetumContent />
    </Suspense>
  );
}