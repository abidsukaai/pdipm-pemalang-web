import crypto from "node:crypto";
import { Prisma, type UserRole } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { logger } from "@/shared/lib/logger";
import { ROLE_META } from "@/shared/lib/rbac";
import {
  buildLoginActivitySummary,
  LoginActivityItem,
  LoginActivitySummary,
  LoginEventStatus,
  MAX_LOGIN_ACTIVITY_LOGS,
  summarizeUserAgent,
} from "@/features/auth/login-activity.dto";

const LOGIN_ACTIVITY_KEY = "internal_login_activity";

export interface RecordLoginActivityInput {
  status: LoginEventStatus;
  identifier: string;
  userId?: string;
  userName?: string;
  role?: UserRole;
  reason?: string;
  ipAddress: string;
  userAgent?: string | null;
}

export const loginActivityService = {
  async list(): Promise<{
    items: LoginActivityItem[];
    summary: LoginActivitySummary;
  }> {
    const row = await prisma.cmsSnapshot.findUnique({
      where: { key: LOGIN_ACTIVITY_KEY },
      select: { payload: true },
    });

    const items =
      row && Array.isArray(row.payload)
        ? (row.payload as unknown as LoginActivityItem[])
        : [];

    return {
      items,
      summary: buildLoginActivitySummary(items),
    };
  },

  /** Catat aktivitas login/logout secara fail-safe (tidak memblokir proses auth) */
  async record(input: RecordLoginActivityInput): Promise<void> {
    try {
      const cleanUa = (input.userAgent ?? "").trim().slice(0, 220);
      const roleLabel = input.role ? ROLE_META[input.role]?.label : undefined;

      const entry: LoginActivityItem = {
        id: `log-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
        status: input.status,
        identifier: input.identifier.trim().toLowerCase().slice(0, 120) || "-",
        ...(input.userId ? { userId: input.userId } : {}),
        ...(input.userName ? { userName: input.userName.trim() } : {}),
        ...(input.role ? { role: input.role } : {}),
        ...(roleLabel ? { roleLabel } : {}),
        ...(input.reason ? { reason: input.reason.trim().slice(0, 180) } : {}),
        ipAddress: input.ipAddress || "unknown",
        deviceSummary: summarizeUserAgent(cleanUa || null),
        ...(cleanUa ? { userAgent: cleanUa } : {}),
        createdAt: new Date().toISOString(),
      };

      const existing = await prisma.cmsSnapshot.findUnique({
        where: { key: LOGIN_ACTIVITY_KEY },
        select: { payload: true },
      });

      const currentItems =
        existing && Array.isArray(existing.payload)
          ? (existing.payload as unknown as LoginActivityItem[])
          : [];

      const nextItems = [entry, ...currentItems].slice(
        0,
        MAX_LOGIN_ACTIVITY_LOGS
      );

      await prisma.cmsSnapshot.upsert({
        where: { key: LOGIN_ACTIVITY_KEY },
        update: {
          payload: nextItems as unknown as Prisma.InputJsonValue,
        },
        create: {
          key: LOGIN_ACTIVITY_KEY,
          payload: nextItems as unknown as Prisma.InputJsonValue,
        },
      });
    } catch (error) {
      logger.error("Gagal mencatat log aktivitas login", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  },

  async clear(): Promise<void> {
    await prisma.cmsSnapshot.upsert({
      where: { key: LOGIN_ACTIVITY_KEY },
      update: {
        payload: [] as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: LOGIN_ACTIVITY_KEY,
        payload: [] as unknown as Prisma.InputJsonValue,
      },
    });
  },
};
