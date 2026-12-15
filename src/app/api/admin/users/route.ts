import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/features/auth/session";
import { createUserSchema } from "@/features/users/user.dto";
import { userService } from "@/features/users/user.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { logger } from "@/shared/lib/logger";

export async function GET() {
  const requestId = crypto.randomUUID();
  try {
    await requireRole("SUPER_ADMIN");
    const users = await userService.listUsers();
    return NextResponse.json({ users });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  try {
    assertSameOrigin(request);
    const actor = await requireRole("SUPER_ADMIN");

    const body = await request.json().catch(() => null);
    const parsed = createUserSchema.parse(body);
    const user = await userService.createUser(parsed);

    logger.info("Admin membuat akun baru", {
      requestId,
      actorId: actor.id,
      targetUserId: user.id,
      role: user.role,
    });

    return NextResponse.json(
      { user, message: `Akun ${user.name} berhasil dibuat.` },
      { status: 201 }
    );
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}