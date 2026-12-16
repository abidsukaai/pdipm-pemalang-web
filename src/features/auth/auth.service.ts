import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import type { UserRole } from "@prisma/client";
import { getServerEnv } from "@/shared/config/env";
import { ForbiddenError, UnauthorizedError } from "@/shared/lib/errors";
import { prisma } from "@/shared/lib/prisma";
import { ROLE_META } from "@/shared/lib/rbac";
import { AdminUser, LoginInput } from "@/features/auth/auth.dto";

export const SESSION_DURATION_SECONDS = 60 * 60 * 12; // 12 jam

/** Hash dummy valid (cost 10) untuk menyamakan waktu komputasi saat akun tidak ditemukan */
const DUMMY_PASSWORD_HASH =
  "$2a$10$CwTycUXWue0Thq9StjUM0uJ8M8M8M8M8M8M8M8M8M8M8M8M8M8M8M";

interface SessionPayload {
  sub: string;
  email: string;
  username: string;
  name: string;
  role: UserRole;
  divisionCode: string | null;
  exp: number;
}

/** Perbandingan aman anti timing-attack dengan hash panjang tetap */
function safeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signData(data: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64url");
}

function isValidUserRole(role: unknown): role is UserRole {
  return typeof role === "string" && role in ROLE_META;
}

export class AuthService {
  async authenticate(
    input: LoginInput
  ): Promise<{ user: AdminUser; token: string }> {
    const identifier = input.email.trim().toLowerCase();

    const dbUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
    });

    if (!dbUser) {
      await bcrypt.compare(input.password, DUMMY_PASSWORD_HASH);
      throw new UnauthorizedError("Email/username atau kata sandi salah.");
    }

    const passwordValid = await bcrypt.compare(
      input.password,
      dbUser.passwordHash
    );

    if (!passwordValid) {
      throw new UnauthorizedError("Email/username atau kata sandi salah.");
    }

    if (!dbUser.isActive) {
      throw new ForbiddenError(
        "Akun Anda sedang dinonaktifkan. Hubungi Admin Utama PD IPM Pemalang."
      );
    }

    await prisma.user.update({
      where: { id: dbUser.id },
      data: { lastLoginAt: new Date() },
    });

    const user: AdminUser = {
      id: dbUser.id,
      email: dbUser.email,
      username: dbUser.username,
      name: dbUser.name,
      role: dbUser.role,
      divisionCode: dbUser.divisionCode,
    };

    const token = this.createSessionToken(user);
    return { user, token };
  }

  createSessionToken(user: AdminUser): string {
    const env = getServerEnv();
    const payload: SessionPayload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      role: user.role,
      divisionCode: user.divisionCode,
      exp: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS,
    };

    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
      "base64url"
    );
    const signature = signData(encodedPayload, env.authSecret);

    return `${encodedPayload}.${signature}`;
  }

  verifySessionToken(token: string | undefined): AdminUser | null {
    if (!token) return null;

    try {
      const parts = token.split(".");
      if (parts.length !== 2) return null;

      const [encodedPayload, receivedSignature] = parts;
      if (!encodedPayload || !receivedSignature) return null;

      const env = getServerEnv();
      const expectedSignature = signData(encodedPayload, env.authSecret);
      if (!safeCompare(receivedSignature, expectedSignature)) return null;

      const decoded = JSON.parse(
        Buffer.from(encodedPayload, "base64url").toString("utf8")
      ) as Partial<SessionPayload>;

      if (
        !decoded.sub ||
        !decoded.email ||
        !decoded.name ||
        !isValidUserRole(decoded.role) ||
        typeof decoded.exp !== "number" ||
        !Number.isFinite(decoded.exp) ||
        decoded.exp < Math.floor(Date.now() / 1000)
      ) {
        return null;
      }

      return {
        id: decoded.sub,
        email: decoded.email,
        username: decoded.username ?? decoded.email.split("@")[0] ?? "user",
        name: decoded.name,
        role: decoded.role,
        divisionCode: decoded.divisionCode ?? null,
      };
    } catch {
      return null;
    }
  }
}

export const authService = new AuthService();