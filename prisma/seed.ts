import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.user.upsert({
    where: { email: "admin@svk.local" },
    update: {},
    create: {
      name: "SVK Admin",
      email: "admin@svk.local",
      passwordHash,
      role: "ADMIN",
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

  console.log("Seeded admin@svk.local / admin123 and sample materials");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
