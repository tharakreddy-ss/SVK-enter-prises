import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDemoAccounts } from "@/lib/auth/ensure-demo-accounts";

/**
 * Diagnostic endpoint for Vercel login issues.
 * GET /api/health/db
 */
export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  const hasAuthSecret = Boolean(
    process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  );

  try {
    await prisma.$connect();
    await ensureDemoAccounts();
    const users = await prisma.user.count();
    const emails = await prisma.user.findMany({
      select: { email: true, role: true, isActive: true },
      orderBy: { email: "asc" },
    });

    return NextResponse.json({
      ok: true,
      hasDatabaseUrl,
      hasAuthSecret,
      users,
      accounts: emails.map((u) => ({
        email: u.email,
        role: u.role,
        active: u.isActive,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        ok: false,
        hasDatabaseUrl,
        hasAuthSecret,
        error: message,
        hint: "If this fails on Vercel, open Atlas → Network Access and allow 0.0.0.0/0 (or Vercel IPs). Confirm DATABASE_URL matches Atlas.",
      },
      { status: 503 },
    );
  } finally {
    await prisma.$disconnect().catch(() => undefined);
  }
}
