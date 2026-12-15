import { z } from "zod";
import type { UserRole } from "@prisma/client";

export const USER_ROLE_VALUES = [
  "SUPER_ADMIN",
  "KETUA_UMUM",
  "SEKRETARIS_UMUM",
  "BENDAHARA_1",
  "BENDAHARA_2",
  "BIDANG_ORGANISASI",
  "BIDANG_PERKADERAN",
  "BIDANG_KDI",
  "BIDANG_PIP",
  "BIDANG_ASBO",
  "BIDANG_PKK",
  "BIDANG_TI",
  "BIDANG_LH",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-z0-9_.-]{3,32}$/;

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama terlalu panjang."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(EMAIL_PATTERN, "Format email tidak valid."),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      USERNAME_PATTERN,
      "Username 3-32 karakter (hanya huruf kecil, angka, titik, strip, atau underscore)."
    ),
  role: z.enum(USER_ROLE_VALUES),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
  isActive: z.boolean().optional().default(true),
});

export const updateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama terlalu panjang.")
    .optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(EMAIL_PATTERN, "Format email tidak valid.")
    .optional(),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      USERNAME_PATTERN,
      "Username 3-32 karakter (hanya huruf kecil, angka, titik, strip, atau underscore)."
    )
    .optional(),
  role: z.enum(USER_ROLE_VALUES).optional(),
  isActive: z.boolean().optional(),
  newPassword: z
    .string()
    .trim()
    .refine(
      (val) => val.length === 0 || (val.length >= 8 && val.length <= 72),
      "Kata sandi baru minimal 8 karakter (atau kosongkan jika tidak diubah)."
    )
    .optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export interface SafeUserItem {
  id: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  divisionCode: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function deriveDivisionCode(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "ADMIN";
    case "KETUA_UMUM":
      return "KETUM";
    case "SEKRETARIS_UMUM":
      return "SEKUM";
    case "BENDAHARA_1":
      return "BENDAHARA_1";
    case "BENDAHARA_2":
      return "BENDAHARA_2";
    default:
      return role.replace("BIDANG_", "");
  }
}