import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/features/auth/session";
import { AdminShell } from "@/features/admin/components/AdminShell";

async function AuthenticatedAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/login");
  }

  return <AdminShell admin={admin}>{children}</AdminShell>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f0f9ff] text-sm font-black text-[#0c4a6e]">
          Memuat Panel Admin PD IPM Pemalang...
        </div>
      }
    >
      <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>
    </Suspense>
  );
}