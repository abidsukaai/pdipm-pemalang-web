import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/features/auth/session";
import { userService } from "@/features/users/user.service";
import { AdminUsersManager } from "@/features/users/components/AdminUsersManager";

async function AdminUsersContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/login");
  }

  const users = await userService.listUsers();
  return <AdminUsersManager initialUsers={users} currentAdminId={admin.id} />;
}

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-3xl border-2 border-sky-100 bg-white" />
      }
    >
      <AdminUsersContent />
    </Suspense>
  );
}