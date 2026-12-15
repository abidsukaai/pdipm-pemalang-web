import { Prisma, UserRole } from "@prisma/client";
import { AdminUser } from "@/features/auth/auth.dto";
import {
  ArchiveItem,
  BranchDirectoryItem,
  CashSummary,
  CashTransactionItem,
  createArchiveSchema,
  createBranchSchema,
  createCashSchema,
  createDispositionSchema,
  createDivisionRecordSchema,
  createKaderSchema,
  createProkerSchema,
  createRantingSchema,
  deleteBranchSchema,
  deleteRantingSchema,
  DispositionItem,
  DivisionRecordItem,
  KaderItem,
  KetumExecutiveOverview,
  RoleProgressSummary,
  updateArchiveSchema,
  updateCashSchema,
  updateDispositionSchema,
  updateDivisionRecordSchema,
  updateKaderSchema,
  updateProkerSchema,
  WorkProgramItem,
} from "@/features/internal/internal.dto";
import { ForbiddenError, NotFoundError } from "@/shared/lib/errors";
import { prisma } from "@/shared/lib/prisma";
import { ALL_INTERNAL_ROLES, ROLE_META } from "@/shared/lib/rbac";

const EXECUTIVE_ROLES: UserRole[] = ["SUPER_ADMIN", "KETUA_UMUM"];
const TREASURER_ROLES: UserRole[] = ["BENDAHARA_1", "BENDAHARA_2", "SUPER_ADMIN"];
const ARCHIVE_WRITERS: UserRole[] = ["SEKRETARIS_UMUM", "SUPER_ADMIN"];
const KADER_WRITERS: UserRole[] = ["BIDANG_PERKADERAN", "SUPER_ADMIN"];
const BRANCH_SEED_KEY = "perkaderan_branches_seeded";

const DEFAULT_PEMALANG_BRANCHES: { name: string; district: string }[] = [
  { name: "PC IPM Pemalang", district: "Kec. Pemalang" },
  { name: "PC IPM Taman", district: "Kec. Taman" },
  { name: "PC IPM Petarukan", district: "Kec. Petarukan" },
  { name: "PC IPM Comal", district: "Kec. Comal" },
  { name: "PC IPM Ampelgading", district: "Kec. Ampelgading" },
  { name: "PC IPM Ulujami", district: "Kec. Ulujami" },
  { name: "PC IPM Bodeh", district: "Kec. Bodeh" },
  { name: "PC IPM Bantarbolang", district: "Kec. Bantarbolang" },
  { name: "PC IPM Randudongkal", district: "Kec. Randudongkal" },
  { name: "PC IPM Moga", district: "Kec. Moga" },
  { name: "PC IPM Pulosari", district: "Kec. Pulosari" },
  { name: "PC IPM Belik", district: "Kec. Belik" },
  { name: "PC IPM Watukumpul", district: "Kec. Watukumpul" },
  { name: "PC IPM Warungpring", district: "Kec. Warungpring" },
];

function isExecutive(role: UserRole): boolean {
  return EXECUTIVE_ROLES.includes(role);
}

function normalizeBranchName(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return "PC IPM Pemalang";
  return cleaned;
}

export class InternalService {
  // =========================================================
  // 1. PROGRAM KERJA (PROKER)
  // =========================================================

  async listWorkPrograms(
    actor: AdminUser,
    filterRole?: UserRole
  ): Promise<WorkProgramItem[]> {
    const where: Prisma.WorkProgramWhereInput = isExecutive(actor.role)
      ? filterRole
        ? { ownerRole: filterRole }
        : {}
      : { ownerRole: actor.role };

    const rows = await prisma.workProgram.findMany({
      where,
      include: { createdBy: { select: { name: true } } },
      orderBy: [{ updatedAt: "desc" }],
    });

    return rows.map((r) => ({
      id: r.id,
      ownerRole: r.ownerRole,
      title: r.title,
      description: r.description,
      targetDate: r.targetDate ? r.targetDate.toISOString() : null,
      progressPct: r.progressPct,
      status: r.status,
      budgetPlan: r.budgetPlan,
      reportSummary: r.reportSummary,
      createdByName: r.createdBy.name,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async createWorkProgram(
    actor: AdminUser,
    raw: unknown
  ): Promise<WorkProgramItem> {
    if (!ALL_INTERNAL_ROLES.includes(actor.role) && !isExecutive(actor.role)) {
      throw new ForbiddenError("Role Anda tidak dapat menambahkan program kerja.");
    }

    const input = createProkerSchema.parse(raw);

    const created = await prisma.workProgram.create({
      data: {
        ownerRole: actor.role,
        title: input.title,
        description: input.description,
        targetDate: input.targetDate,
        progressPct: input.progressPct,
        status: input.status,
        budgetPlan: input.budgetPlan,
        reportSummary: input.reportSummary,
        createdById: actor.id,
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: created.id,
      ownerRole: created.ownerRole,
      title: created.title,
      description: created.description,
      targetDate: created.targetDate ? created.targetDate.toISOString() : null,
      progressPct: created.progressPct,
      status: created.status,
      budgetPlan: created.budgetPlan,
      reportSummary: created.reportSummary,
      createdByName: created.createdBy.name,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  async updateWorkProgram(
    actor: AdminUser,
    id: string,
    raw: unknown
  ): Promise<WorkProgramItem> {
    const existing = await prisma.workProgram.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Program kerja", id);

    if (existing.ownerRole !== actor.role && actor.role !== "SUPER_ADMIN") {
      throw new ForbiddenError(
        "Anda hanya dapat mengubah program kerja milik bidang/jabatan sendiri."
      );
    }

    const input = updateProkerSchema.parse(raw);

    const updated = await prisma.workProgram.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.targetDate !== undefined
          ? { targetDate: input.targetDate }
          : {}),
        ...(input.progressPct !== undefined
          ? { progressPct: input.progressPct }
          : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.budgetPlan !== undefined
          ? { budgetPlan: input.budgetPlan }
          : {}),
        ...(input.reportSummary !== undefined
          ? { reportSummary: input.reportSummary }
          : {}),
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: updated.id,
      ownerRole: updated.ownerRole,
      title: updated.title,
      description: updated.description,
      targetDate: updated.targetDate ? updated.targetDate.toISOString() : null,
      progressPct: updated.progressPct,
      status: updated.status,
      budgetPlan: updated.budgetPlan,
      reportSummary: updated.reportSummary,
      createdByName: updated.createdBy.name,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async deleteWorkProgram(actor: AdminUser, id: string): Promise<void> {
    const existing = await prisma.workProgram.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Program kerja", id);

    if (existing.ownerRole !== actor.role && actor.role !== "SUPER_ADMIN") {
      throw new ForbiddenError(
        "Anda hanya dapat menghapus program kerja milik bidang/jabatan sendiri."
      );
    }

    await prisma.workProgram.delete({ where: { id } });
  }

  // =========================================================
  // 2. DISPOSISI & EVALUASI KETUA UMUM
  // =========================================================

  async listDispositions(actor: AdminUser): Promise<DispositionItem[]> {
    const where: Prisma.DispositionNoteWhereInput = isExecutive(actor.role)
      ? {}
      : { targetRole: actor.role };

    const rows = await prisma.dispositionNote.findMany({
      where,
      include: { author: { select: { name: true } } },
      orderBy: [{ createdAt: "desc" }],
    });

    return rows.map((r) => ({
      id: r.id,
      targetRole: r.targetRole,
      subject: r.subject,
      message: r.message,
      priority: r.priority,
      status: r.status,
      replyNote: r.replyNote,
      authorName: r.author.name,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async createDisposition(
    actor: AdminUser,
    raw: unknown
  ): Promise<DispositionItem> {
    if (!isExecutive(actor.role)) {
      throw new ForbiddenError(
        "Hanya Ketua Umum atau Admin Utama yang dapat mengirim disposisi/evaluasi."
      );
    }

    const input = createDispositionSchema.parse(raw);

    const created = await prisma.dispositionNote.create({
      data: {
        targetRole: input.targetRole,
        subject: input.subject,
        message: input.message,
        priority: input.priority,
        authorId: actor.id,
      },
      include: { author: { select: { name: true } } },
    });

    return {
      id: created.id,
      targetRole: created.targetRole,
      subject: created.subject,
      message: created.message,
      priority: created.priority,
      status: created.status,
      replyNote: created.replyNote,
      authorName: created.author.name,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  async updateDisposition(
    actor: AdminUser,
    id: string,
    raw: unknown
  ): Promise<DispositionItem> {
    const existing = await prisma.dispositionNote.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Catatan disposisi", id);

    const isRecipient = existing.targetRole === actor.role;
    if (!isRecipient && !isExecutive(actor.role)) {
      throw new ForbiddenError("Anda tidak berhak menanggapi disposisi ini.");
    }

    const input = updateDispositionSchema.parse(raw);

    const updated = await prisma.dispositionNote.update({
      where: { id },
      data: {
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.replyNote !== undefined
          ? { replyNote: input.replyNote }
          : {}),
      },
      include: { author: { select: { name: true } } },
    });

    return {
      id: updated.id,
      targetRole: updated.targetRole,
      subject: updated.subject,
      message: updated.message,
      priority: updated.priority,
      status: updated.status,
      replyNote: updated.replyNote,
      authorName: updated.author.name,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async deleteDisposition(actor: AdminUser, id: string): Promise<void> {
    if (!isExecutive(actor.role)) {
      throw new ForbiddenError(
        "Hanya Ketua Umum/Admin yang dapat menghapus disposisi."
      );
    }
    const existing = await prisma.dispositionNote.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Catatan disposisi", id);
    await prisma.dispositionNote.delete({ where: { id } });
  }

  // =========================================================
  // 3. E-ARSIP SURAT & SK (SEKRETARIS UMUM)
  // =========================================================

  async listArchives(actor: AdminUser): Promise<ArchiveItem[]> {
    if (actor.role !== "SEKRETARIS_UMUM" && !isExecutive(actor.role)) {
      throw new ForbiddenError(
        "E-Arsip hanya dapat diakses Sekretaris Umum dan Ketua Umum."
      );
    }

    const rows = await prisma.archiveDocument.findMany({
      include: { createdBy: { select: { name: true } } },
      orderBy: [{ documentDate: "desc" }, { createdAt: "desc" }],
    });

    return rows.map((r) => ({
      id: r.id,
      letterNumber: r.letterNumber,
      title: r.title,
      category: r.category,
      senderOrTo: r.senderOrTo,
      documentDate: r.documentDate.toISOString(),
      fileUrl: r.fileUrl,
      notes: r.notes,
      createdByName: r.createdBy.name,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async createArchive(actor: AdminUser, raw: unknown): Promise<ArchiveItem> {
    if (!ARCHIVE_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Sekretaris Umum yang dapat mencatat E-Arsip."
      );
    }

    const input = createArchiveSchema.parse(raw);

    const created = await prisma.archiveDocument.create({
      data: {
        letterNumber: input.letterNumber,
        title: input.title,
        category: input.category,
        senderOrTo: input.senderOrTo,
        documentDate: input.documentDate,
        fileUrl: input.fileUrl,
        notes: input.notes,
        createdById: actor.id,
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: created.id,
      letterNumber: created.letterNumber,
      title: created.title,
      category: created.category,
      senderOrTo: created.senderOrTo,
      documentDate: created.documentDate.toISOString(),
      fileUrl: created.fileUrl,
      notes: created.notes,
      createdByName: created.createdBy.name,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async updateArchive(
    actor: AdminUser,
    id: string,
    raw: unknown
  ): Promise<ArchiveItem> {
    if (!ARCHIVE_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Sekretaris Umum yang dapat mengubah E-Arsip."
      );
    }
    const existing = await prisma.archiveDocument.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Dokumen arsip", id);

    const input = updateArchiveSchema.parse(raw);

    const updated = await prisma.archiveDocument.update({
      where: { id },
      data: {
        ...(input.letterNumber !== undefined
          ? { letterNumber: input.letterNumber }
          : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.senderOrTo !== undefined
          ? { senderOrTo: input.senderOrTo }
          : {}),
        ...(input.documentDate !== undefined
          ? { documentDate: input.documentDate }
          : {}),
        ...(input.fileUrl !== undefined ? { fileUrl: input.fileUrl } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: updated.id,
      letterNumber: updated.letterNumber,
      title: updated.title,
      category: updated.category,
      senderOrTo: updated.senderOrTo,
      documentDate: updated.documentDate.toISOString(),
      fileUrl: updated.fileUrl,
      notes: updated.notes,
      createdByName: updated.createdBy.name,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async deleteArchive(actor: AdminUser, id: string): Promise<void> {
    if (!ARCHIVE_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Sekretaris Umum yang dapat menghapus E-Arsip."
      );
    }
    const existing = await prisma.archiveDocument.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Dokumen arsip", id);
    await prisma.archiveDocument.delete({ where: { id } });
  }

  // =========================================================
  // 4. BUKU KAS & RAB (BENDAHARA 1 & 2)
  // =========================================================

  async listCashTransactions(
    actor: AdminUser
  ): Promise<{ items: CashTransactionItem[]; summary: CashSummary }> {
    if (!TREASURER_ROLES.includes(actor.role) && !isExecutive(actor.role)) {
      throw new ForbiddenError(
        "Buku kas hanya dapat diakses Bendahara dan Ketua Umum."
      );
    }

    const rows = await prisma.cashTransaction.findMany({
      include: { createdBy: { select: { name: true } } },
      orderBy: [{ txDate: "desc" }, { createdAt: "desc" }],
    });

    let totalPemasukan = 0;
    let totalPengeluaran = 0;
    let pendingRabCount = 0;

    const items: CashTransactionItem[] = rows.map((r) => {
      const countsTowardBalance =
        r.status === "TERCATAT" || r.status === "DISETUJUI";
      if (countsTowardBalance) {
        if (r.type === "PEMASUKAN") totalPemasukan += r.amount;
        if (r.type === "PENGELUARAN") totalPengeluaran += r.amount;
      }
      if (r.status === "PENGAJUAN") pendingRabCount += 1;

      return {
        id: r.id,
        type: r.type,
        title: r.title,
        divisionRole: r.divisionRole,
        amount: r.amount,
        txDate: r.txDate.toISOString(),
        status: r.status,
        receiptUrl: r.receiptUrl,
        notes: r.notes,
        createdByName: r.createdBy.name,
        createdAt: r.createdAt.toISOString(),
      };
    });

    return {
      items,
      summary: {
        totalPemasukan,
        totalPengeluaran,
        saldoAkhir: totalPemasukan - totalPengeluaran,
        pendingRabCount,
      },
    };
  }

  async createCashTransaction(
    actor: AdminUser,
    raw: unknown
  ): Promise<CashTransactionItem> {
    if (!TREASURER_ROLES.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bendahara 1 & 2 yang dapat mencatat transaksi kas."
      );
    }

    const input = createCashSchema.parse(raw);

    const created = await prisma.cashTransaction.create({
      data: {
        type: input.type,
        title: input.title,
        divisionRole: input.divisionRole,
        amount: input.amount,
        txDate: input.txDate ?? new Date(),
        status: input.status,
        receiptUrl: input.receiptUrl,
        notes: input.notes,
        createdById: actor.id,
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: created.id,
      type: created.type,
      title: created.title,
      divisionRole: created.divisionRole,
      amount: created.amount,
      txDate: created.txDate.toISOString(),
      status: created.status,
      receiptUrl: created.receiptUrl,
      notes: created.notes,
      createdByName: created.createdBy.name,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async updateCashTransaction(
    actor: AdminUser,
    id: string,
    raw: unknown
  ): Promise<CashTransactionItem> {
    if (!TREASURER_ROLES.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bendahara 1 & 2 yang dapat mengubah transaksi kas."
      );
    }
    const existing = await prisma.cashTransaction.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Transaksi kas", id);

    const input = updateCashSchema.parse(raw);

    const updated = await prisma.cashTransaction.update({
      where: { id },
      data: {
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.divisionRole !== undefined
          ? { divisionRole: input.divisionRole }
          : {}),
        ...(input.amount !== undefined ? { amount: input.amount } : {}),
        ...(input.txDate ? { txDate: input.txDate } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.receiptUrl !== undefined
          ? { receiptUrl: input.receiptUrl }
          : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: updated.id,
      type: updated.type,
      title: updated.title,
      divisionRole: updated.divisionRole,
      amount: updated.amount,
      txDate: updated.txDate.toISOString(),
      status: updated.status,
      receiptUrl: updated.receiptUrl,
      notes: updated.notes,
      createdByName: updated.createdBy.name,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async deleteCashTransaction(actor: AdminUser, id: string): Promise<void> {
    if (!TREASURER_ROLES.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bendahara 1 & 2 yang dapat menghapus transaksi kas."
      );
    }
    const existing = await prisma.cashTransaction.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Transaksi kas", id);
    await prisma.cashTransaction.delete({ where: { id } });
  }

  // =========================================================
  // 5. DIREKTORI CABANG/RANTING & DATABASE ANGGOTA (PERKADERAN)
  // =========================================================

  private async ensureDefaultBranchesSeededOnce(): Promise<void> {
    const marker = await prisma.cmsSnapshot.findUnique({
      where: { key: BRANCH_SEED_KEY },
      select: { key: true },
    });
    if (marker) return;

    const existingPc = await prisma.branchPc.findMany({
      select: { name: true },
    });
    const existingSet = new Set(
      existingPc.map((pc) => pc.name.trim().toLowerCase())
    );

    const missing = DEFAULT_PEMALANG_BRANCHES.filter(
      (def) => !existingSet.has(def.name.toLowerCase())
    );

    if (missing.length > 0) {
      await prisma.branchPc.createMany({
        data: missing.map((m) => ({
          name: m.name,
          district: m.district,
          chairperson: "-",
          period: "2024-2026",
          status: "AKTIF",
        })),
      });
    }

    await prisma.cmsSnapshot.upsert({
      where: { key: BRANCH_SEED_KEY },
      update: { payload: { seededAt: new Date().toISOString() } },
      create: {
        key: BRANCH_SEED_KEY,
        payload: { seededAt: new Date().toISOString() },
      },
    });
  }

  private async ensureBranchAndRantingSaved(
    branchPcName: string,
    rantingPrName?: string | null,
    schoolName?: string | null,
    districtOverride?: string | null
  ): Promise<void> {
    const cleanBranch = normalizeBranchName(branchPcName);
    let pc = await prisma.branchPc.findFirst({
      where: { name: { equals: cleanBranch, mode: "insensitive" } },
    });

    if (!pc) {
      const matchedDefault = DEFAULT_PEMALANG_BRANCHES.find(
        (b) => b.name.toLowerCase() === cleanBranch.toLowerCase()
      );
      pc = await prisma.branchPc.create({
        data: {
          name: matchedDefault?.name ?? cleanBranch,
          district:
            districtOverride?.trim() ||
            matchedDefault?.district ||
            cleanBranch.replace(/^PC\s+IPM\s+/i, "Kec. "),
          chairperson: "-",
          period: "2024-2026",
          status: "AKTIF",
        },
      });
    }

    const cleanRanting = rantingPrName?.trim();
    if (cleanRanting) {
      const existingPr = await prisma.rantingPr.findFirst({
        where: {
          branchPcId: pc.id,
          name: { equals: cleanRanting, mode: "insensitive" },
        },
      });
      if (!existingPr) {
        await prisma.rantingPr.create({
          data: {
            branchPcId: pc.id,
            name: cleanRanting,
            schoolName: schoolName?.trim() || "-",
            chairperson: "-",
            period: "2024-2026",
            status: "AKTIF",
          },
        });
      }
    }
  }

  async listBranchDirectory(
    actor: AdminUser,
    kadersOverride?: KaderItem[]
  ): Promise<BranchDirectoryItem[]> {
    if (actor.role !== "BIDANG_PERKADERAN" && !isExecutive(actor.role)) {
      throw new ForbiddenError(
        "Direktori cabang & ranting hanya untuk Bidang Perkaderan dan Ketua Umum."
      );
    }

    // Seed 14 cabang bawaan hanya 1x pertama kali; setelah itu cabang yang dihapus tetap terhapus
    await this.ensureDefaultBranchesSeededOnce();

    const [dbBranches, kaderRows] = await Promise.all([
      prisma.branchPc.findMany({
        include: {
          rantings: {
            orderBy: { name: "asc" },
          },
        },
        orderBy: { name: "asc" },
      }),
      kadersOverride
        ? Promise.resolve(kadersOverride)
        : prisma.kader.findMany({
            select: {
              branchPcName: true,
              rantingPrName: true,
              schoolOrCampus: true,
            },
          }),
    ]);

    const branchMap = new Map<string, BranchDirectoryItem>();

    // 1. Masukkan data Cabang & Ranting dari PostgreSQL
    for (const pc of dbBranches) {
      const key = pc.name.trim().toLowerCase();
      const existing = branchMap.get(key) ?? {
        name: pc.name.trim(),
        district: pc.district,
        rantings: [],
      };

      const seenPr = new Set(
        existing.rantings.map((r) => r.name.trim().toLowerCase())
      );

      for (const pr of pc.rantings) {
        const prKey = pr.name.trim().toLowerCase();
        if (!seenPr.has(prKey)) {
          seenPr.add(prKey);
          existing.rantings.push({
            id: pr.id,
            name: pr.name.trim(),
            schoolName: pr.schoolName,
          });
        }
      }

      branchMap.set(key, existing);
    }

    // 2. Gabungkan nama PC/PR yang sudah tercatat di data anggota aktif
    for (const k of kaderRows) {
      const pcName = normalizeBranchName(k.branchPcName);
      const pcKey = pcName.toLowerCase();
      const existing = branchMap.get(pcKey) ?? {
        name: pcName,
        district: pcName.replace(/^PC\s+IPM\s+/i, "Kec. "),
        rantings: [],
      };

      const prName = k.rantingPrName?.trim();
      if (prName) {
        const hasPr = existing.rantings.some(
          (r) => r.name.toLowerCase() === prName.toLowerCase()
        );
        if (!hasPr) {
          existing.rantings.push({
            id: `kader-pr-${pcKey}-${prName.toLowerCase()}`,
            name: prName,
            schoolName: k.schoolOrCampus || "-",
          });
        }
      }

      branchMap.set(pcKey, existing);
    }

    return Array.from(branchMap.values()).map((branch) => ({
      ...branch,
      rantings: [...branch.rantings].sort((a, b) =>
        a.name.localeCompare(b.name, "id")
      ),
    }));
  }

  async createBranch(
    actor: AdminUser,
    raw: unknown
  ): Promise<BranchDirectoryItem[]> {
    if (!KADER_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bidang Perkaderan yang dapat menambah Pimpinan Cabang."
      );
    }

    const input = createBranchSchema.parse(raw);
    await this.ensureDefaultBranchesSeededOnce();
    await this.ensureBranchAndRantingSaved(
      input.branchPcName,
      null,
      null,
      input.district
    );

    return this.listBranchDirectory(actor);
  }

  async deleteBranch(
    actor: AdminUser,
    raw: unknown
  ): Promise<{ branches: BranchDirectoryItem[]; kaders: KaderItem[] }> {
    if (!KADER_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bidang Perkaderan yang dapat menghapus Pimpinan Cabang."
      );
    }

    const input = deleteBranchSchema.parse(raw);
    const cleanBranch = normalizeBranchName(input.branchPcName);

    await this.ensureDefaultBranchesSeededOnce();

    // Hapus BranchPc (RantingPr di dalamnya otomatis terhapus karena onDelete: Cascade)
    await prisma.branchPc.deleteMany({
      where: { name: { equals: cleanBranch, mode: "insensitive" } },
    });

    // Hapus juga data anggota pada cabang tersebut agar tidak memunculkan cabang kembali
    await prisma.kader.deleteMany({
      where: { branchPcName: { equals: cleanBranch, mode: "insensitive" } },
    });

    const kaders = await this.listKaders(actor);
    const branches = await this.listBranchDirectory(actor, kaders);
    return { branches, kaders };
  }

  async createBranchRanting(
    actor: AdminUser,
    raw: unknown
  ): Promise<BranchDirectoryItem[]> {
    if (!KADER_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bidang Perkaderan yang dapat menambah Pimpinan Ranting."
      );
    }

    const input = createRantingSchema.parse(raw);
    await this.ensureDefaultBranchesSeededOnce();
    await this.ensureBranchAndRantingSaved(
      input.branchPcName,
      input.rantingName,
      input.schoolName
    );

    return this.listBranchDirectory(actor);
  }

  async deleteBranchRanting(
    actor: AdminUser,
    raw: unknown
  ): Promise<{ branches: BranchDirectoryItem[]; kaders: KaderItem[] }> {
    if (!KADER_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bidang Perkaderan yang dapat menghapus Pimpinan Ranting."
      );
    }

    const input = deleteRantingSchema.parse(raw);
    const cleanBranch = normalizeBranchName(input.branchPcName);
    const cleanRanting = input.rantingName.trim();

    const matchingBranches = await prisma.branchPc.findMany({
      where: { name: { equals: cleanBranch, mode: "insensitive" } },
      select: { id: true },
    });

    if (matchingBranches.length > 0) {
      await prisma.rantingPr.deleteMany({
        where: {
          branchPcId: { in: matchingBranches.map((b) => b.id) },
          name: { equals: cleanRanting, mode: "insensitive" },
        },
      });
    }

    // Hapus anggota di ranting tersebut agar ranting benar-benar bersih
    await prisma.kader.deleteMany({
      where: {
        branchPcName: { equals: cleanBranch, mode: "insensitive" },
        rantingPrName: { equals: cleanRanting, mode: "insensitive" },
      },
    });

    const kaders = await this.listKaders(actor);
    const branches = await this.listBranchDirectory(actor, kaders);
    return { branches, kaders };
  }

  async listKaders(actor: AdminUser): Promise<KaderItem[]> {
    if (actor.role !== "BIDANG_PERKADERAN" && !isExecutive(actor.role)) {
      throw new ForbiddenError(
        "Database anggota hanya dapat diakses Bidang Perkaderan dan Ketua Umum."
      );
    }

    const rows = await prisma.kader.findMany({
      include: { createdBy: { select: { name: true } } },
      orderBy: [{ createdAt: "desc" }],
    });

    return rows.map((r) => ({
      id: r.id,
      fullName: r.fullName,
      gender: r.gender,
      birthYear: r.birthYear,
      schoolOrCampus: r.schoolOrCampus,
      branchPcName: r.branchPcName,
      rantingPrName: r.rantingPrName,
      cadreLevel: r.cadreLevel,
      joinYear: r.joinYear,
      isActive: r.isActive,
      notes: r.notes,
      createdByName: r.createdBy.name,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async createKader(actor: AdminUser, raw: unknown): Promise<KaderItem> {
    if (!KADER_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bidang Perkaderan yang dapat menambah data anggota."
      );
    }

    const input = createKaderSchema.parse(raw);
    const cleanBranch = normalizeBranchName(input.branchPcName);

    await this.ensureBranchAndRantingSaved(
      cleanBranch,
      input.rantingPrName,
      input.schoolOrCampus
    );

    const created = await prisma.kader.create({
      data: {
        fullName: input.fullName,
        gender: input.gender,
        birthYear: input.birthYear,
        phone: null,
        schoolOrCampus: input.schoolOrCampus,
        branchPcName: cleanBranch,
        rantingPrName: input.rantingPrName,
        cadreLevel: input.cadreLevel,
        joinYear: input.joinYear,
        isActive: input.isActive,
        notes: input.notes,
        createdById: actor.id,
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: created.id,
      fullName: created.fullName,
      gender: created.gender,
      birthYear: created.birthYear,
      schoolOrCampus: created.schoolOrCampus,
      branchPcName: created.branchPcName,
      rantingPrName: created.rantingPrName,
      cadreLevel: created.cadreLevel,
      joinYear: created.joinYear,
      isActive: created.isActive,
      notes: created.notes,
      createdByName: created.createdBy.name,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async updateKader(
    actor: AdminUser,
    id: string,
    raw: unknown
  ): Promise<KaderItem> {
    if (!KADER_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bidang Perkaderan yang dapat mengubah data anggota."
      );
    }
    const existing = await prisma.kader.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Data anggota", id);

    const input = updateKaderSchema.parse(raw);

    if (input.branchPcName || input.rantingPrName) {
      await this.ensureBranchAndRantingSaved(
        input.branchPcName ?? existing.branchPcName,
        input.rantingPrName ?? existing.rantingPrName,
        input.schoolOrCampus ?? existing.schoolOrCampus
      );
    }

    const updated = await prisma.kader.update({
      where: { id },
      data: {
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.gender !== undefined ? { gender: input.gender } : {}),
        ...(input.birthYear !== undefined
          ? { birthYear: input.birthYear }
          : {}),
        ...(input.schoolOrCampus !== undefined
          ? { schoolOrCampus: input.schoolOrCampus }
          : {}),
        ...(input.branchPcName !== undefined
          ? { branchPcName: normalizeBranchName(input.branchPcName) }
          : {}),
        ...(input.rantingPrName !== undefined
          ? { rantingPrName: input.rantingPrName }
          : {}),
        ...(input.cadreLevel !== undefined
          ? { cadreLevel: input.cadreLevel }
          : {}),
        ...(input.joinYear !== undefined ? { joinYear: input.joinYear } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: updated.id,
      fullName: updated.fullName,
      gender: updated.gender,
      birthYear: updated.birthYear,
      schoolOrCampus: updated.schoolOrCampus,
      branchPcName: updated.branchPcName,
      rantingPrName: updated.rantingPrName,
      cadreLevel: updated.cadreLevel,
      joinYear: updated.joinYear,
      isActive: updated.isActive,
      notes: updated.notes,
      createdByName: updated.createdBy.name,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  async deleteKader(actor: AdminUser, id: string): Promise<void> {
    if (!KADER_WRITERS.includes(actor.role)) {
      throw new ForbiddenError(
        "Hanya Bidang Perkaderan yang dapat menghapus data anggota."
      );
    }
    const existing = await prisma.kader.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Data anggota", id);
    await prisma.kader.delete({ where: { id } });
  }

  // =========================================================
  // 6. MODUL KHUSUS 7 BIDANG (ORGANISASI, KDI, PIP, ASBO, PKK, TI, LH)
  // =========================================================

  async listDivisionRecords(
    actor: AdminUser,
    filterRole?: UserRole
  ): Promise<DivisionRecordItem[]> {
    const where: Prisma.DivisionRecordWhereInput = isExecutive(actor.role)
      ? filterRole
        ? { ownerRole: filterRole }
        : {}
      : { ownerRole: actor.role };

    const rows = await prisma.divisionRecord.findMany({
      where,
      include: { createdBy: { select: { name: true } } },
      orderBy: [{ updatedAt: "desc" }],
    });

    return rows.map((r) => ({
      id: r.id,
      ownerRole: r.ownerRole,
      recordType: r.recordType,
      title: r.title,
      summary: r.summary,
      status: r.status,
      attachmentUrl: r.attachmentUrl,
      metadata:
        r.metadata &&
        typeof r.metadata === "object" &&
        !Array.isArray(r.metadata)
          ? (r.metadata as Record<string, unknown>)
          : null,
      createdByName: r.createdBy.name,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async createDivisionRecord(
    actor: AdminUser,
    raw: unknown
  ): Promise<DivisionRecordItem> {
    const meta = ROLE_META[actor.role];
    if (!meta?.divisionRecord) {
      throw new ForbiddenError(
        "Modul catatan khusus bidang ini tidak tersedia untuk role Anda."
      );
    }

    const input = createDivisionRecordSchema.parse(raw);

    const created = await prisma.divisionRecord.create({
      data: {
        ownerRole: actor.role,
        recordType: meta.divisionRecord.recordType,
        title: input.title,
        summary: input.summary,
        status: input.status,
        attachmentUrl: input.attachmentUrl,
        metadata: input.metadata
          ? (input.metadata as Prisma.InputJsonValue)
          : undefined,
        createdById: actor.id,
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: created.id,
      ownerRole: created.ownerRole,
      recordType: created.recordType,
      title: created.title,
      summary: created.summary,
      status: created.status,
      attachmentUrl: created.attachmentUrl,
      metadata:
        created.metadata &&
        typeof created.metadata === "object" &&
        !Array.isArray(created.metadata)
          ? (created.metadata as Record<string, unknown>)
          : null,
      createdByName: created.createdBy.name,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  async updateDivisionRecord(
    actor: AdminUser,
    id: string,
    raw: unknown
  ): Promise<DivisionRecordItem> {
    const existing = await prisma.divisionRecord.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Catatan bidang", id);

    if (existing.ownerRole !== actor.role && actor.role !== "SUPER_ADMIN") {
      throw new ForbiddenError(
        "Anda hanya dapat mengubah data milik bidang sendiri."
      );
    }

    const input = updateDivisionRecordSchema.parse(raw);

    const updated = await prisma.divisionRecord.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.summary !== undefined ? { summary: input.summary } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.attachmentUrl !== undefined
          ? { attachmentUrl: input.attachmentUrl }
          : {}),
        ...(input.metadata !== undefined
          ? {
              metadata:
                input.metadata === null
                  ? Prisma.JsonNull
                  : (input.metadata as Prisma.InputJsonValue),
            }
          : {}),
      },
      include: { createdBy: { select: { name: true } } },
    });

    return {
      id: updated.id,
      ownerRole: updated.ownerRole,
      recordType: updated.recordType,
      title: updated.title,
      summary: updated.summary,
      status: updated.status,
      attachmentUrl: updated.attachmentUrl,
      metadata:
        updated.metadata &&
        typeof updated.metadata === "object" &&
        !Array.isArray(updated.metadata)
          ? (updated.metadata as Record<string, unknown>)
          : null,
      createdByName: updated.createdBy.name,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async deleteDivisionRecord(actor: AdminUser, id: string): Promise<void> {
    const existing = await prisma.divisionRecord.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Catatan bidang", id);

    if (existing.ownerRole !== actor.role && actor.role !== "SUPER_ADMIN") {
      throw new ForbiddenError(
        "Anda hanya dapat menghapus data milik bidang sendiri."
      );
    }

    await prisma.divisionRecord.delete({ where: { id } });
  }

  // =========================================================
  // 7. EXECUTIVE MONITORING (KHUSUS KETUA UMUM & ADMIN UTAMA)
  // =========================================================

  async getKetumOverview(actor: AdminUser): Promise<KetumExecutiveOverview> {
    if (!isExecutive(actor.role)) {
      throw new ForbiddenError(
        "Dashboard pemantauan menyeluruh hanya untuk Ketua Umum dan Admin Utama."
      );
    }

    // Batch kecil agar koneksi pooler Supabase tetap stabil
    const [activeUsers, prokers, dispositions] = await Promise.all([
      prisma.user.count({ where: { isActive: true } }),
      this.listWorkPrograms(actor),
      this.listDispositions(actor),
    ]);

    const [archives, cashData] = await Promise.all([
      this.listArchives(actor),
      this.listCashTransactions(actor),
    ]);

    const [kaders, divisionRecords] = await Promise.all([
      this.listKaders(actor),
      this.listDivisionRecords(actor),
    ]);

    const branchDirectory = await this.listBranchDirectory(actor, kaders);

    const completedProker = prokers.filter((p) => p.status === "COMPLETED").length;
    const avgProkerProgress =
      prokers.length > 0
        ? Math.round(
            prokers.reduce((acc, item) => acc + item.progressPct, 0) /
              prokers.length
          )
        : 0;

    // Rekap jenjang kader
    const levelMap = new Map<KaderItem["cadreLevel"], number>();
    const branchMap = new Map<string, number>();
    for (const k of kaders) {
      levelMap.set(k.cadreLevel, (levelMap.get(k.cadreLevel) ?? 0) + 1);
      const pc = k.branchPcName.trim() || "Belum diisi";
      branchMap.set(pc, (branchMap.get(pc) ?? 0) + 1);
    }

    const kaderByLevel = Array.from(levelMap.entries()).map(([level, count]) => ({
      level,
      count,
    }));

    const topBranches = Array.from(branchMap.entries())
      .map(([branchPcName, count]) => ({ branchPcName, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Rekap kinerja per jabatan/bidang
    const roleBreakdown: RoleProgressSummary[] = ALL_INTERNAL_ROLES.map((r) => {
      const meta = ROLE_META[r];
      const ownProkers = prokers.filter((p) => p.ownerRole === r);
      const done = ownProkers.filter((p) => p.status === "COMPLETED").length;
      const avg =
        ownProkers.length > 0
          ? Math.round(
              ownProkers.reduce((acc, p) => acc + p.progressPct, 0) /
                ownProkers.length
            )
          : 0;

      let specialCount = 0;
      let specialLabel = "Catatan Bidang";

      if (r === "SEKRETARIS_UMUM") {
        specialCount = archives.length;
        specialLabel = "Dokumen Arsip";
      } else if (r === "BENDAHARA_1" || r === "BENDAHARA_2") {
        specialCount = cashData.items.length;
        specialLabel = "Transaksi Kas";
      } else if (r === "BIDANG_PERKADERAN") {
        specialCount = kaders.length;
        specialLabel = "Anggota Terdata";
      } else {
        specialCount = divisionRecords.filter((d) => d.ownerRole === r).length;
        specialLabel = meta.divisionRecord?.menuLabel ?? "Catatan Bidang";
      }

      return {
        role: r,
        label: meta.label,
        totalProker: ownProkers.length,
        completedProker: done,
        avgProgress: avg,
        specialCount,
        specialLabel,
      };
    });

    const openDispositions = dispositions.filter(
      (d) => d.status !== "DITINDAKLANJUTI"
    ).length;

    return {
      totals: {
        activeUsers,
        totalProker: prokers.length,
        completedProker,
        avgProkerProgress,
        totalKader: kaders.length,
        totalArsip: archives.length,
        totalDivisionRecords: divisionRecords.length,
        openDispositions,
      },
      cashSummary: cashData.summary,
      kaderByLevel,
      topBranches,
      roleBreakdown,
      branchDirectory,
      allProkers: prokers,
      allArchives: archives,
      allCash: cashData.items,
      allKaders: kaders,
      allDivisionRecords: divisionRecords,
      recentProkers: prokers.slice(0, 12),
      recentArchives: archives.slice(0, 8),
      recentCash: cashData.items.slice(0, 8),
      recentKaders: kaders.slice(0, 10),
      recentDivisionRecords: divisionRecords.slice(0, 12),
      dispositions,
    };
  }
}

export const internalService = new InternalService();