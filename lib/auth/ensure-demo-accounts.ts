import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const DEMO_USERS = [
  {
    email: "superadmin@svk.local",
    name: "SVK Super Admin",
    role: "SUPER_ADMIN" as const,
    password: "superadmin123",
  },
  {
    email: "admin@svk.local",
    name: "SVK Admin",
    role: "ADMIN" as const,
    password: "admin123",
  },
  {
    email: "customer@svk.local",
    name: "SVK Customer",
    role: "CUSTOMER" as const,
    password: "customer123",
  },
] as const;

/**
 * Idempotent: creates any missing demo accounts (does not overwrite existing).
 * Safe to call from login when production DB was never seeded.
 */
export async function ensureDemoAccounts() {
  for (const u of DEMO_USERS) {
    const existing = await prisma.user.findUnique({
      where: { email: u.email },
      select: { id: true },
    });
    if (existing) continue;

    const passwordHash = await bcrypt.hash(u.password, 10);
    await prisma.user.create({
      data: {
        email: u.email,
        name: u.name,
        role: u.role,
        passwordHash,
        isActive: true,
      },
    });
  }
}
