function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(
      `Environment variable "${name}" belum diatur. Pastikan file .env.local sudah dibuat dan server dev di-restart.`
    );
  }
  return value.trim();
}

export function getServerEnv() {
  const authSecret = requiredEnv("AUTH_SECRET");
  if (authSecret.length < 32) {
    throw new Error(
      `Environment variable "AUTH_SECRET" minimal harus 32 karakter demi keamanan sesi.`
    );
  }

  return {
    adminEmail: requiredEnv("ADMIN_EMAIL").toLowerCase(),
    adminPassword: requiredEnv("ADMIN_PASSWORD"),
    adminName: process.env.ADMIN_NAME?.trim() || "Admin PD IPM Pemalang",
    authSecret,
    nodeEnv: process.env.NODE_ENV || "development",
  } as const;
}