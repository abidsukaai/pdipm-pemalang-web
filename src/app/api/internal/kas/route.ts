import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireSessionUser } from "@/features/auth/session";
import { internalService } from "@/features/internal/internal.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";

export async function GET() {
  const requestId = crypto.randomUUID();
  try {
    const actor = await requireSessionUser();
    const data = await internalService.listCashTransactions(actor);
    return NextResponse.json(data);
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
    const item = await internalService.createCashTransaction(actor, body);
    return NextResponse.json(
      { item, message: "Transaksi kas berhasil dicatat." },
      { status: 201 }
    );
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}