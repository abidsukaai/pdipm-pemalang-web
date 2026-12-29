import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { getCurrentSessionUser } from "@/features/auth/session";
import { getDefaultRouteForRole } from "@/shared/lib/rbac";

export const metadata: Metadata = {
  title: "Login Portal Pengurus",
  description:
    "Gerbang masuk internal pengurus PD IPM Kabupaten Pemalang.",
  robots: {
    index: false,
    follow: false,
  },
};

async function LoginGate() {
  const user = await getCurrentSessionUser();
  if (user) {
    redirect(getDefaultRouteForRole(user.role));
  }
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0c4a6e]" />}>
      <LoginGate />
    </Suspense>
  );
}
