import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireSessionUser } from "@/features/auth/session";
import { internalService } from "@/features/internal/internal.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";

export async function GET() {
  const requestId = crypto.randomUUID();
  try {
    const actor = await requireSessionUser();
    const branches = await internalService.listBranchDirectory(actor);
    return NextResponse.json({ branches });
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
    const branches = await internalService.createBranchRanting(actor, body);
    return NextResponse.json(
      { branches, message: "Pimpinan Ranting berhasil ditambahkan." },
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
    const data = await internalService.deleteBranchRanting(actor, body);
    return NextResponse.json({
      ...data,
      message: "Pimpinan Ranting beserta anggotanya berhasil dihapus.",
    });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}