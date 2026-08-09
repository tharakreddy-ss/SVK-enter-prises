import { config } from "dotenv";
import { resolve } from "path";
import { PrismaClient } from "@prisma/client";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

const prisma = new PrismaClient();

async function main() {
  await prisma.$connect();
  const [users, materials, customers] = await Promise.all([
    prisma.user.count(),
    prisma.material.count(),
    prisma.customer.count(),
  ]);
  const emails = await prisma.user.findMany({
    select: { email: true, role: true, isActive: true },
    orderBy: { email: "asc" },
  });
  console.log("Connected OK");
  console.log(`Users: ${users}`);
  console.log(`Materials: ${materials}`);
  console.log(`Customers: ${customers}`);
  for (const u of emails) {
    console.log(`  - ${u.email} (${u.role}) active=${u.isActive}`);
  }
}

main()
  .catch((e) => {
    console.error("NOT connected:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
