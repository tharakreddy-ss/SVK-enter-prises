import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/auth.config";
import {
  canAccessSuperAdminPortal,
  homePathForRole,
  type Role,
} from "@/lib/permissions";

/**
 * Edge Middleware uses the edge-safe auth config only (JWT cookie decode).
 * Do not import `@/lib/auth` here — that module pulls Prisma into the Edge bundle.
 */
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const path = req.nextUrl.pathname;
  const isLogin = path.startsWith("/login");
  const isSuperAdminRoute = path.startsWith("/super-admin");
  const role = req.auth?.user?.role as Role | undefined;

  if (!isLoggedIn && !isLogin) {
    const url = new URL("/login", req.nextUrl.origin);
    url.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(url);
  }

  if (isLoggedIn && isLogin) {
    const home = role ? homePathForRole(role) : "/dashboard";
    return NextResponse.redirect(new URL(home, req.nextUrl.origin));
  }

  if (isLoggedIn && isSuperAdminRoute) {
    if (!role || !canAccessSuperAdminPortal(role)) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
    }
  }

  if (isLoggedIn && role === "SUPER_ADMIN" && path === "/portal") {
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
