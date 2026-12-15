import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole } from "@/features/auth/session";
import { updateUserSchema } from "@/features/users/user.dto";
import { userService } from "@/features/users/user.service";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import { logger } from "@/shared/lib/logger";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = crypto.randomUUID();
  try {
    assertSameOrigin(request);
    const actor = await requireRole("SUPER_ADMIN");
    const { id } = await context.params;

    const body = await request.json().catch(() => null);
    const parsed = updateUserSchema.parse(body);
    const user = await userService.updateUser(id, parsed, actor.id);

    logger.info("Admin memperbarui akun", {
      requestId,
      actorId: actor.id,
      targetUserId: user.id,
      role: user.role,
      isActive: user.isActive,
      passwordReset: Boolean(parsed.newPassword),
    });

    return NextResponse.json({
      user,
      message: `Akun ${user.name} berhasil diperbarui.`,
    });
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
    const actor = await requireRole("SUPER_ADMIN");
    const { id } = await context.params;

    await userService.deleteUser(id, actor.id);

    logger.info("Admin menghapus akun", {
      requestId,
      actorId: actor.id,
      targetUserId: id,
    });

    return NextResponse.json({ message: "Akun berhasil dihapus." });
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}