import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";
import type { Role } from "@/lib/permissions";
import { authConfig } from "@/lib/auth/auth.config";
import { ensureDemoAccounts } from "@/lib/auth/ensure-demo-accounts";

/**
 * Full Auth.js instance for Node.js runtimes (Route Handlers, Server Components,
 * Server Actions). Prisma user lookup runs only here during sign-in — never in
 * Edge Middleware.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase();

        try {
          // Self-heal empty production DBs (seed often skipped or different URI)
          await ensureDemoAccounts();

          const user = await prisma.user.findUnique({ where: { email } });
          if (!user) return null;
          if (!user.isActive) return null;

          const valid = await bcrypt.compare(
            parsed.data.password,
            user.passwordHash,
          );
          if (!valid) return null;

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role as Role,
          };
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Unknown database error";
          console.error(
            "[auth] authorize failed — check DATABASE_URL / Atlas Network Access:",
            message,
          );
          throw new Error(`DATABASE_UNREACHABLE: ${message}`);
        }
      },
    }),
  ],
});
