import crypto from "node:crypto";
import { Prisma, type UserRole } from "@prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { logger } from "@/shared/lib/logger";
import { ROLE_META } from "@/shared/lib/rbac";
import {
  AUDIT_MODULE_LABELS,
  AuditModuleKey,
  buildAuditDiff,
  buildContentAuditSummary,
  ContentAuditItem,
  ContentAuditSummary,
  MAX_CONTENT_AUDIT_LOGS,
} from "@/features/admin/content-audit.dto";

const CONTENT_AUDIT_KEY = "internal_content_audit";

export interface RecordContentAuditInput {
  module: AuditModuleKey;
  previousData: unknown;
  nextData: unknown;
  actor: {
    id: string;
    name: string;
    role: UserRole;
  };
  cleanedFilesCount?: number;
}

export const contentAuditService = {
  async list(): Promise<{
    items: ContentAuditItem[];
    summary: ContentAuditSummary;
  }> {
    const row = await prisma.cmsSnapshot.findUnique({
      where: { key: CONTENT_AUDIT_KEY },
      select: { payload: true },
    });

    const items =
      row && Array.isArray(row.payload)
        ? (row.payload as unknown as ContentAuditItem[])
        : [];

    return {
      items,
      summary: buildContentAuditSummary(items),
    };
  },

  /** Catat perubahan konten secara fail-safe (tidak memblokir proses simpan) */
  async record(input: RecordContentAuditInput): Promise<void> {
    try {
      const diff = buildAuditDiff(
        input.module,
        input.previousData,
        input.nextData
      );
      const actorRoleLabel =
        ROLE_META[input.actor.role]?.label ?? input.actor.role;

      const entry: ContentAuditItem = {
        id: `audit-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
        module: input.module,
        moduleLabel: AUDIT_MODULE_LABELS[input.module],
        action: diff.action,
        summary: diff.summary,
        actorId: input.actor.id,
        actorName: input.actor.name,
        actorRole: input.actor.role,
        actorRoleLabel,
        cleanedFilesCount: input.cleanedFilesCount ?? 0,
        createdAt: new Date().toISOString(),
      };

      const existing = await prisma.cmsSnapshot.findUnique({
        where: { key: CONTENT_AUDIT_KEY },
        select: { payload: true },
      });

      const currentItems =
        existing && Array.isArray(existing.payload)
          ? (existing.payload as unknown as ContentAuditItem[])
          : [];

      const nextItems = [entry, ...currentItems].slice(
        0,
        MAX_CONTENT_AUDIT_LOGS
      );

      await prisma.cmsSnapshot.upsert({
        where: { key: CONTENT_AUDIT_KEY },
        update: {
          payload: nextItems as unknown as Prisma.InputJsonValue,
        },
        create: {
          key: CONTENT_AUDIT_KEY,
          payload: nextItems as unknown as Prisma.InputJsonValue,
        },
      });
    } catch (error) {
      logger.error("Gagal mencatat audit perubahan konten", {
        module: input.module,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  },

  async clear(): Promise<void> {
    await prisma.cmsSnapshot.upsert({
      where: { key: CONTENT_AUDIT_KEY },
      update: {
        payload: [] as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: CONTENT_AUDIT_KEY,
        payload: [] as unknown as Prisma.InputJsonValue,
      },
    });
  },
};
