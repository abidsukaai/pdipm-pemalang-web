import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { authService } from "@/features/auth/auth.service";
import { requireSessionUser, setSessionCookie } from "@/features/auth/session";
import { assertSameOrigin, handleRouteError } from "@/shared/lib/api-response";
import {
  FieldError,
  ForbiddenError,
  RateLimitError,
  UnauthorizedError,
  ValidationError,
} from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import { prisma } from "@/shared/lib/prisma";
import {
  checkRateLimitPersistent,
  resetRateLimitPersistent,
} from "@/shared/lib/rate-limit";

interface ChangePasswordBody {
  currentPassword?: unknown;
  newPassword?: unknown;
  confirmPassword?: unknown;
}

export async function POST(request: Request) {
  const requestId = crypto.randomUUID();
  const startTime = Date.now();

  try {
    assertSameOrigin(request);
    const sessionUser = await requireSessionUser();

    // Batasi percobaan ganti sandi per akun (cegah brute-force sandi lama)
    const rateKey = `change-pwd:${sessionUser.id}`;
    const limit = await checkRateLimitPersistent(rateKey, {
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!limit.allowed) {
      throw new RateLimitError(
        limit.retryAfterSec,
        `Terlalu banyak percobaan ubah kata sandi. Silakan tunggu sekitar ${Math.ceil(
          limit.retryAfterSec / 60
        )} menit lagi.`
      );
    }

    const body = (await request.json().catch(() => null)) as
      | ChangePasswordBody
      | null;

    const currentPassword =
      typeof body?.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword : "";
    const confirmPassword =
      typeof body?.confirmPassword === "string" ? body.confirmPassword : "";

    const errors: FieldError[] = [];

    if (!currentPassword) {
      errors.push({
        field: "currentPassword",
        message: "Kata sandi saat ini wajib diisi.",
      });
    }

    if (newPassword.length < 8) {
      errors.push({
        field: "newPassword",
        message: "Kata sandi baru minimal 8 karakter.",
      });
    } else if (newPassword.length > 128) {
      errors.push({
        field: "newPassword",
        message: "Kata sandi baru maksimal 128 karakter.",
      });
    } else if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      errors.push({
        field: "newPassword",
        message: "Kata sandi baru wajib mengandung kombinasi huruf dan angka.",
      });
    }

    if (newPassword && currentPassword && newPassword === currentPassword) {
      errors.push({
        field: "newPassword",
        message: "Kata sandi baru tidak boleh sama dengan kata sandi saat ini.",
      });
    }

    if (newPassword !== confirmPassword) {
      errors.push({
        field: "confirmPassword",
        message: "Konfirmasi kata sandi baru tidak cocok.",
      });
    }

    if (errors.length > 0) {
      throw new ValidationError(errors);
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: sessionUser.id },
    });

    if (!dbUser) {
      throw new UnauthorizedError("Sesi akun tidak ditemukan. Silakan login ulang.");
    }

    if (!dbUser.isActive) {
      throw new ForbiddenError(
        "Akun Anda sedang dinonaktifkan. Hubungi Admin Utama PD IPM Pemalang."
      );
    }

    const isCurrentValid = await bcrypt.compare(
      currentPassword,
      dbUser.passwordHash
    );

    if (!isCurrentValid) {
      throw new ValidationError([
        {
          field: "currentPassword",
          message: "Kata sandi saat ini salah.",
        },
      ]);
    }

    const nextHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: dbUser.id },
      data: { passwordHash: nextHash },
    });

    await resetRateLimitPersistent(rateKey);

    // Segarkan token sesi agar tetap aktif mulus setelah ganti sandi
    const refreshedToken = authService.createSessionToken({
      id: dbUser.id,
      email: dbUser.email,
      username: dbUser.username,
      name: dbUser.name,
      role: dbUser.role,
      divisionCode: dbUser.divisionCode,
    });
    await setSessionCookie(refreshedToken);

    logger.info("Kata sandi diperbarui mandiri oleh pengguna", {
      requestId,
      userId: dbUser.id,
      role: dbUser.role,
      duration_ms: Date.now() - startTime,
    });

    return NextResponse.json(
      { message: "Kata sandi berhasil diperbarui." },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return handleRouteError(error, requestId);
  }
}
