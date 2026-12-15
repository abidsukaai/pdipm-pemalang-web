import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

interface SeedAccount {
  email: string;
  username: string;
  name: string;
  role: UserRole;
  divisionCode: string | null;
  isSuperAdmin?: boolean;
}

const DEFAULT_ACCOUNTS: SeedAccount[] = [
  {
    email: process.env.ADMIN_EMAIL || "admin@pdipmpemalang.or.id",
    username: "superadmin",
    name: "Admin Utama PD IPM Pemalang",
    role: UserRole.SUPER_ADMIN,
    divisionCode: "ADMIN",
    isSuperAdmin: true,
  },
  {
    email: "ketum@pdipmpemalang.or.id",
    username: "ketum",
    name: "Ketua Umum PD IPM Pemalang",
    role: UserRole.KETUA_UMUM,
    divisionCode: "KETUM",
  },
  {
    email: "sekum@pdipmpemalang.or.id",
    username: "sekum",
    name: "Sekretaris Umum PD IPM Pemalang",
    role: UserRole.SEKRETARIS_UMUM,
    divisionCode: "SEKUM",
  },
  {
    email: "bendahara1@pdipmpemalang.or.id",
    username: "bendahara1",
    name: "Bendahara 1 PD IPM Pemalang",
    role: UserRole.BENDAHARA_1,
    divisionCode: "BENDAHARA_1",
  },
  {
    email: "bendahara2@pdipmpemalang.or.id",
    username: "bendahara2",
    name: "Bendahara 2 PD IPM Pemalang",
    role: UserRole.BENDAHARA_2,
    divisionCode: "BENDAHARA_2",
  },
  {
    email: "organisasi@pdipmpemalang.or.id",
    username: "bidang_organisasi",
    name: "Ketua Bidang Organisasi",
    role: UserRole.BIDANG_ORGANISASI,
    divisionCode: "ORGANISASI",
  },
  {
    email: "perkaderan@pdipmpemalang.or.id",
    username: "bidang_perkaderan",
    name: "Ketua Bidang Perkaderan",
    role: UserRole.BIDANG_PERKADERAN,
    divisionCode: "PERKADERAN",
  },
  {
    email: "kdi@pdipmpemalang.or.id",
    username: "bidang_kdi",
    name: "Ketua Bidang KDI",
    role: UserRole.BIDANG_KDI,
    divisionCode: "KDI",
  },
  {
    email: "pip@pdipmpemalang.or.id",
    username: "bidang_pip",
    name: "Ketua Bidang PIP",
    role: UserRole.BIDANG_PIP,
    divisionCode: "PIP",
  },
  {
    email: "asbo@pdipmpemalang.or.id",
    username: "bidang_asbo",
    name: "Ketua Bidang ASBO",
    role: UserRole.BIDANG_ASBO,
    divisionCode: "ASBO",
  },
  {
    email: "pkk@pdipmpemalang.or.id",
    username: "bidang_pkk",
    name: "Ketua Bidang PKK",
    role: UserRole.BIDANG_PKK,
    divisionCode: "PKK",
  },
  {
    email: "ti@pdipmpemalang.or.id",
    username: "bidang_ti",
    name: "Ketua Bidang TI",
    role: UserRole.BIDANG_TI,
    divisionCode: "TI",
  },
  {
    email: "lh@pdipmpemalang.or.id",
    username: "bidang_lh",
    name: "Ketua Bidang Lingkungan Hidup",
    role: UserRole.BIDANG_LH,
    divisionCode: "LH",
  },
];

async function main() {
  const adminPlainPassword =
    process.env.ADMIN_PASSWORD ||
    process.env.SEED_DEFAULT_PASSWORD ||
    "PdipmAdmin2026!";

  const internalPlainPassword =
    process.env.SEED_DEFAULT_PASSWORD || "IpmPemalang2026!";

  const adminHash = await bcrypt.hash(adminPlainPassword, 12);
  const internalHash = await bcrypt.hash(internalPlainPassword, 12);

  console.log("Menyiapkan 13 akun multi-role PD IPM Pemalang...");

  for (const acc of DEFAULT_ACCOUNTS) {
    await prisma.user.upsert({
      where: { email: acc.email },
      update: {
        name: acc.name,
        role: acc.role,
        divisionCode: acc.divisionCode,
      },
      create: {
        email: acc.email,
        username: acc.username,
        name: acc.name,
        passwordHash: acc.isSuperAdmin ? adminHash : internalHash,
        role: acc.role,
        divisionCode: acc.divisionCode,
        isActive: true,
      },
    });
  }

  const totalUsers = await prisma.user.count();
  console.log(`Selesai! Total akun di database sekarang: ${totalUsers} akun.`);
  console.log(
    "Catatan: Password akun internal default diambil dari SEED_DEFAULT_PASSWORD (fallback: IpmPemalang2026!). Segera ubah via Admin Utama setelah login."
  );
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });