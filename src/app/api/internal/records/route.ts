import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { UserRole } from "@prisma/client";
import { requireSessionUser } from "@/features/auth/session";
import { internalService } from "@/features/internal/internal.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { ROLE_META } from "@/shared/lib/rbac";

export async function GET(request: Request) {
  const requestId = crypto.randomUUID();
  try {
    const actor = await requireSessionUser();
    const { searchParams } = new URL(request.url);
    const roleParam = searchParams.get("role");
    const filterRole =
      roleParam && roleParam in ROLE_META ? (roleParam as UserRole) : undefined;

    const items = await internalService.listDivisionRecords(actor, filterRole);
    return NextResponse.json({ items });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  try {
    assertSameOrigin(request);
    const actor = await requireSessionUser();
    const body = await request.json().catch(() => null);
    const item = await internalService.createDivisionRecord(actor, body);
    return NextResponse.json(
      { item, message: "Catatan bidang berhasil disimpan." },
      { status: 201 }
    );
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}