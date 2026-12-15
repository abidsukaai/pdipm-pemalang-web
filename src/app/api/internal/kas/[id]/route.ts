import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireSessionUser } from "@/features/auth/session";
import { internalService } from "@/features/internal/internal.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = crypto.randomUUID();
  try {
    assertSameOrigin(request);
    const actor = await requireSessionUser();
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const item = await internalService.updateCashTransaction(actor, id, body);
    return NextResponse.json({ item, message: "Transaksi kas diperbarui." });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = crypto.randomUUID();
  try {
    assertSameOrigin(request);
    const actor = await requireSessionUser();
    const { id } = await context.params;
    await internalService.deleteCashTransaction(actor, id);
    return NextResponse.json({ message: "Transaksi kas dihapus." });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}