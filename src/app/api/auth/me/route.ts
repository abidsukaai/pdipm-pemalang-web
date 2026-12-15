import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/features/auth/session";
import { getDefaultRouteForRole, getRoleMeta } from "@/shared/lib/rbac";

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    user,
    roleMeta: getRoleMeta(user.role),
    redirectTo: getDefaultRouteForRole(user.role),
  });
}