import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireSessionUser } from "@/features/auth/session";
import { internalService } from "@/features/internal/internal.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  try {
    assertSameOrigin(request);
    const actor = await requireSessionUser();
    const body = await request.json().catch(() => null);
    const branches = await internalService.createBranch(actor, body);
    return NextResponse.json(
      { branches, message: "Pimpinan Cabang berhasil ditambahkan." },
      { status: 201 }
    );
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}

export async function DELETE(request: Request) {
  const requestId = crypto.randomUUID();
  try {
    assertSameOrigin(request);
    const actor = await requireSessionUser();
    const body = await request.json().catch(() => null);
    const data = await internalService.deleteBranch(actor, body);
    return NextResponse.json({
      ...data,
      message: "Pimpinan Cabang beserta ranting & anggotanya berhasil dihapus.",
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}