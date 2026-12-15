import { AdminUser } from "@/features/auth/auth.dto";
import { getCurrentAdmin } from "@/features/auth/session";
import { UnauthorizedError } from "@/shared/lib/errors";

export async function requireAdminApi(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new UnauthorizedError("Sesi admin tidak valid. Silakan login kembali.");
  }
  return admin;
}