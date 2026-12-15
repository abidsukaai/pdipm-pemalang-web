import { cookies } from "next/headers";
import { connection } from "next/server";
import type { UserRole } from "@prisma/client";
import { AdminUser } from "@/features/auth/auth.dto";
import {
  authService,
  SESSION_DURATION_SECONDS,
} from "@/features/auth/auth.service";
import { ForbiddenError, UnauthorizedError } from "@/shared/lib/errors";
import { prisma } from "@/shared/lib/prisma";
import {
  AppZone,
  canAccessInternalModule,
  canAccessZone,
  InternalModuleKey,
} from "@/shared/lib/rbac";

export const SESSION_COOKIE_NAME = "pdipm_admin_session";

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Mengambil sesi user aktif dari cookie + verifikasi status aktif di PostgreSQL
 * untuk semua 13 role (Admin Utama, Ketum, Pimpinan Harian, dan 8 Bidang).
 */
export async function getCurrentSessionUser(): Promise<AdminUser | null> {
  await connection();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const decoded = authService.verifySessionToken(token);
  if (!decoded) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: decoded.id },
    select: {
      id: true,
      email: true,
      username: true,
      name: true,
      role: true,
      divisionCode: true,
      isActive: true,
    },
  });

  if (!dbUser || !dbUser.isActive) {
    return null;
  }

  return {
    id: dbUser.id,
    email: dbUser.email,
    username: dbUser.username,
    name: dbUser.name,
    role: dbUser.role,
    divisionCode: dbUser.divisionCode,
  };
}

/**
 * Khusus menjaga zona Admin Utama (/admin & /api/admin/*).
 * Role selain SUPER_ADMIN otomatis dianggap tidak punya akses admin utama.
 */
export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const user = await getCurrentSessionUser();
  if (!user || user.role !== "SUPER_ADMIN") return null;
  return user;
}

export async function requireSessionUser(): Promise<AdminUser> {
  const user = await getCurrentSessionUser();
  if (!user) {
    throw new UnauthorizedError("Sesi berakhir atau belum login. Silakan login kembali.");
  }
  return user;
}

export async function requireRole(...roles: UserRole[]): Promise<AdminUser> {
  const user = await requireSessionUser();
  if (!roles.includes(user.role)) {
    throw new ForbiddenError("Role akun Anda tidak memiliki izin untuk aksi ini.");
  }
  return user;
}

export async function requireZone(zone: AppZone): Promise<AdminUser> {
  const user = await requireSessionUser();
  if (!canAccessZone(user.role, zone)) {
    throw new ForbiddenError("Anda tidak memiliki izin mengakses zona dashboard ini.");
  }
  return user;
}

export async function requireInternalModule(
  mod: InternalModuleKey
): Promise<AdminUser> {
  const user = await requireSessionUser();
  if (!canAccessInternalModule(user.role, mod)) {
    throw new ForbiddenError(
      "Modul ini khusus untuk pimpinan/bidang terkait dan tidak tersedia untuk role Anda."
    );
  }
  return user;
}