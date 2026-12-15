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
    const item = await internalService.updateDivisionRecord(actor, id, body);
    return NextResponse.json({ item, message: "Catatan bidang diperbarui." });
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
    await internalService.deleteDivisionRecord(actor, id);
    return NextResponse.json({ message: "Catatan bidang dihapus." });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}