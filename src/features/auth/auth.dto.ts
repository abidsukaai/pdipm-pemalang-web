import type { UserRole } from "@prisma/client";
import { FieldError, ValidationError } from "@/shared/lib/errors";

export type AdminRole = UserRole;

export interface AdminUser {
  id: string;
  email: string;
  username: string;
  name: string;
  role: AdminRole;
  divisionCode: string | null;
}

export interface LoginInput {
  email: string; // Dapat berupa email resmi atau username
  password: string;
}

export function parseLoginInput(raw: unknown): LoginInput {
  const errors: FieldError[] = [];

  if (!raw || typeof raw !== "object") {
    throw new ValidationError([
      { field: "body", message: "Format data login tidak valid." },
    ]);
  }

  const record = raw as Record<string, unknown>;
  const rawIdentifier =
    typeof record.email === "string"
      ? record.email
      : typeof record.identifier === "string"
      ? record.identifier
      : "";
  const email = rawIdentifier.trim().toLowerCase();
  const password = typeof record.password === "string" ? record.password : "";

  if (!email) {
    errors.push({
      field: "email",
      message: "Email atau username wajib diisi.",
    });
  } else if (email.length < 3) {
    errors.push({
      field: "email",
      message: "Email atau username terlalu pendek.",
    });
  }

  if (!password) {
    errors.push({ field: "password", message: "Kata sandi wajib diisi." });
  } else if (password.length < 6) {
    errors.push({
      field: "password",
      message: "Kata sandi minimal 6 karakter.",
    });
  }

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  return { email, password };
}