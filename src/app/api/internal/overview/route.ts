import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import { requireSessionUser } from "@/features/auth/session";
import { internalService } from "@/features/internal/internal.service";
import { handleRouteError } from "@/shared/lib/api-response";

export async function GET() {
  await connection();
  const requestId = crypto.randomUUID();
  try {
    const actor = await requireSessionUser();
    const overview = await internalService.getKetumOverview(actor);
    return NextResponse.json(overview);
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}