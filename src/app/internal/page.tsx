import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/features/auth/session";
import {
  canAccessZone,
  getDefaultRouteForRole,
  getRoleMeta,
} from "@/shared/lib/rbac";
import { internalService } from "@/features/internal/internal.service";
import { contentService } from "@/features/admin/content.service";
import { LibraryItem } from "@/features/library/data/library-mock";
import { InternalShell } from "@/features/internal/components/InternalShell";
import { InternalWorkspaceClient } from "@/features/internal/components/InternalWorkspaceClient";

async function InternalContent() {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (!canAccessZone(user.role, "internal")) {
    redirect(getDefaultRouteForRole(user.role));
  }

  const roleMeta = getRoleMeta(user.role);

  const [prokers, dispositions] = await Promise.all([
    internalService.listWorkPrograms(user),
    internalService.listDispositions(user),
  ]);

  const archives =
    user.role === "SEKRETARIS_UMUM"
      ? await internalService.listArchives(user)
      : [];

  const cash =
    user.role === "BENDAHARA_1" || user.role === "BENDAHARA_2"
      ? await internalService.listCashTransactions(user)
      : {
          items: [],
          summary: {
            totalPemasukan: 0,
            totalPengeluaran: 0,
            saldoAkhir: 0,
            pendingRabCount: 0,
          },
        };

  const kaders =
    user.role === "BIDANG_PERKADERAN"
      ? await internalService.listKaders(user)
      : [];

  const branches =
    user.role === "BIDANG_PERKADERAN"
      ? await internalService.listBranchDirectory(user, kaders)
      : [];

  const divisionRecords = roleMeta.divisionRecord
    ? await internalService.listDivisionRecords(user)
    : [];

  const libraryItems: LibraryItem[] =
    user.role === "BIDANG_PIP"
      ? await contentService.getSection("library")
      : [];

  return (
    <InternalShell
      user={user}
      title={`Workspace ${roleMeta.label}`}
      subtitle="Kelola program kerja, data operasional bidang, dan tindak lanjut disposisi"
    >
      <InternalWorkspaceClient
        user={user}
        initialProkers={prokers}
        initialDispositions={dispositions}
        initialArchives={archives}
        initialCash={cash}
        initialKaders={kaders}
        initialBranches={branches}
        initialDivisionRecords={divisionRecords}
        initialLibraryItems={libraryItems}
      />
    </InternalShell>
  );
}

export default function InternalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4faff] p-8">
          <div className="mx-auto h-64 max-w-7xl animate-pulse rounded-3xl bg-white" />
        </div>
      }
    >
      <InternalContent />
    </Suspense>
  );
}
