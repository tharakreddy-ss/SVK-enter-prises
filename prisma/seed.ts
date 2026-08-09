import { config } from "dotenv";
import { resolve } from "path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// Prefer process.env (Vercel). Load local files when present.
config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set — cannot seed");
  process.exit(1);
}

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);
  const superHash = await bcrypt.hash("superadmin123", 10);

  await prisma.user.upsert({
    where: { email: "superadmin@svk.local" },
    update: {
      name: "SVK Super Admin",
      role: "SUPER_ADMIN",
      isActive: true,
      passwordHash: superHash,
    },
    create: {
      name: "SVK Super Admin",
      email: "superadmin@svk.local",
      passwordHash: superHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@svk.local" },
    update: {
      name: "SVK Admin",
      role: "ADMIN",
      isActive: true,
      passwordHash,
    },
    create: {
      name: "SVK Admin",
      email: "admin@svk.local",
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  const customerHash = await bcrypt.hash("customer123", 10);
  await prisma.user.upsert({
    where: { email: "customer@svk.local" },
    update: {
      name: "SVK Customer",
      role: "CUSTOMER",
      isActive: true,
      passwordHash: customerHash,
    },
    create: {
      name: "SVK Customer",
      email: "customer@svk.local",
      passwordHash: customerHash,
      role: "CUSTOMER",
      isActive: true,
    },
  });

  const materials = [
    {
      sku: "MS-ROD-12",
      name: "Mild steel rod 12mm",
      unit: "m",
      quantityOnHand: 240,
      costPrice: 48,
      sellPrice: 62,
    },
    {
      sku: "CEMENT-OPC",
      name: "OPC Cement 50kg",
      unit: "bag",
      quantityOnHand: 80,
      costPrice: 320,
      sellPrice: 360,
    },
    {
      sku: "PIPE-PVC-1",
      name: "PVC pipe 1 inch",
      unit: "m",
      quantityOnHand: 150,
      costPrice: 28,
      sellPrice: 39,
    },
  ];

  for (const m of materials) {
    await prisma.material.upsert({
      where: { sku: m.sku },
      update: m,
      create: m,
    });
  }

  const users = await prisma.user.count();
  console.log("Seeded OK");
  console.log(`  Users in DB: ${users}`);
  console.log("  superadmin@svk.local / superadmin123 (SUPER_ADMIN)");
  console.log("  admin@svk.local / admin123 (ADMIN)");
  console.log("  customer@svk.local / customer123 (CUSTOMER)");
  console.log("  + sample materials");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
