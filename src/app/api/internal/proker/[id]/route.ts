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
    const item = await internalService.updateWorkProgram(actor, id, body);
    return NextResponse.json({ item, message: "Program kerja diperbarui." });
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
    await internalService.deleteWorkProgram(actor, id);
    return NextResponse.json({ message: "Program kerja dihapus." });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}