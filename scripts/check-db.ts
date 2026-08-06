import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.$connect();
  const [users, materials, customers] = await Promise.all([
    prisma.user.count(),
    prisma.material.count(),
    prisma.customer.count(),
  ]);
  console.log("Connected OK");
  console.log(`Users: ${users}`);
  console.log(`Materials: ${materials}`);
  console.log(`Customers: ${customers}`);
}

main()
  .catch((e) => {
    console.error("NOT connected:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
