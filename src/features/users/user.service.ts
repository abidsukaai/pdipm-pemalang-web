import bcrypt from "bcryptjs";
import { prisma } from "@/shared/lib/prisma";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/shared/lib/errors";
import {
  CreateUserInput,
  deriveDivisionCode,
  SafeUserItem,
  UpdateUserInput,
} from "@/features/users/user.dto";

const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  username: true,
  role: true,
  divisionCode: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

type SelectedUser = {
  id: string;
  name: string;
  email: string;
  username: string;
  role: SafeUserItem["role"];
  divisionCode: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

function toSafeUserItem(row: SelectedUser): SafeUserItem {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    username: row.username,
    role: row.role,
    divisionCode: row.divisionCode,
    isActive: row.isActive,
    lastLoginAt: row.lastLoginAt ? row.lastLoginAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class UserService {
  async listUsers(): Promise<SafeUserItem[]> {
    const rows = await prisma.user.findMany({
      select: SAFE_USER_SELECT,
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    });
    return rows.map(toSafeUserItem);
  }

  async createUser(input: CreateUserInput): Promise<SafeUserItem> {
    const duplicate = await prisma.user.findFirst({
      where: {
        OR: [{ email: input.email }, { username: input.username }],
      },
      select: { email: true, username: true },
    });

    if (duplicate) {
      if (duplicate.email === input.email) {
        throw new ConflictError("Email tersebut sudah digunakan oleh akun lain.");
      }
      throw new ConflictError("Username tersebut sudah digunakan oleh akun lain.");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);

    const created = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        username: input.username,
        role: input.role,
        divisionCode: deriveDivisionCode(input.role),
        passwordHash,
        isActive: input.isActive,
      },
      select: SAFE_USER_SELECT,
    });

    return toSafeUserItem(created);
  }

  async updateUser(
    targetId: string,
    input: UpdateUserInput,
    actorId: string
  ): Promise<SafeUserItem> {
    const existing = await prisma.user.findUnique({
      where: { id: targetId },
      select: SAFE_USER_SELECT,
    });

    if (!existing) {
      throw new NotFoundError("Akun pengguna", targetId);
    }

    if (targetId === actorId) {
      if (input.isActive === false) {
        throw new ForbiddenError(
          "Anda tidak dapat menonaktifkan akun Admin Utama yang sedang dipakai."
        );
      }
      if (input.role && input.role !== "SUPER_ADMIN") {
        throw new ForbiddenError(
          "Anda tidak dapat menurunkan role akun Admin Utama sendiri."
        );
      }
    }

    if (input.email && input.email !== existing.email) {
      const emailTaken = await prisma.user.findUnique({
        where: { email: input.email },
        select: { id: true },
      });
      if (emailTaken) {
        throw new ConflictError("Email tersebut sudah digunakan akun lain.");
      }
    }

    if (input.username && input.username !== existing.username) {
      const usernameTaken = await prisma.user.findUnique({
        where: { username: input.username },
        select: { id: true },
      });
      if (usernameTaken) {
        throw new ConflictError("Username tersebut sudah digunakan akun lain.");
      }
    }

    const dataToUpdate: {
      name?: string;
      email?: string;
      username?: string;
      role?: SafeUserItem["role"];
      divisionCode?: string;
      isActive?: boolean;
      passwordHash?: string;
    } = {};

    if (input.name !== undefined) dataToUpdate.name = input.name;
    if (input.email !== undefined) dataToUpdate.email = input.email;
    if (input.username !== undefined) dataToUpdate.username = input.username;
    if (input.isActive !== undefined) dataToUpdate.isActive = input.isActive;
    if (input.role !== undefined) {
      dataToUpdate.role = input.role;
      dataToUpdate.divisionCode = deriveDivisionCode(input.role);
    }
    if (input.newPassword && input.newPassword.length >= 8) {
      dataToUpdate.passwordHash = await bcrypt.hash(input.newPassword, 12);
    }

    const updated = await prisma.user.update({
      where: { id: targetId },
      data: dataToUpdate,
      select: SAFE_USER_SELECT,
    });

    return toSafeUserItem(updated);
  }

  async deleteUser(targetId: string, actorId: string): Promise<void> {
    if (targetId === actorId) {
      throw new ForbiddenError(
        "Anda tidak dapat menghapus akun Admin Utama yang sedang aktif."
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id: targetId },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundError("Akun pengguna", targetId);
    }

    // Jika akun sudah punya riwayat data internal, nonaktifkan saja agar data organisasi tidak ikut rusak
    const [prokerCount, arsipCount, kasCount, kaderCount, divCount] =
      await Promise.all([
        prisma.workProgram.count({ where: { createdById: targetId } }),
        prisma.archiveDocument.count({ where: { createdById: targetId } }),
        prisma.cashTransaction.count({ where: { createdById: targetId } }),
        prisma.kader.count({ where: { createdById: targetId } }),
        prisma.divisionRecord.count({ where: { createdById: targetId } }),
      ]);

    const totalLinked =
      prokerCount + arsipCount + kasCount + kaderCount + divCount;

    if (totalLinked > 0) {
      throw new ConflictError(
        "Akun ini sudah memiliki riwayat data internal. Nonaktifkan akunnya saja agar arsip organisasi tetap utuh."
      );
    }

    await prisma.user.delete({ where: { id: targetId } });
  }
}

export const userService = new UserService();