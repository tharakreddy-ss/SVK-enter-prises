import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/permissions";

/**
 * Edge-compatible Auth.js config.
 * Used by middleware — must NOT import Prisma, bcrypt, or Node-only modules.
 * JWT/session callbacks only read/write token fields already present on the JWT.
 */
export const authConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
