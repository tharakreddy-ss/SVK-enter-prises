import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/auth.config";
import {
  canAccessSuperAdminPortal,
  homePathForRole,
  type Role,
} from "@/lib/permissions";

/**
 * Edge middleware — uses authConfig only (no Prisma / bcrypt).
 * Full credentials provider lives in lib/auth/index.ts (Node runtime).
 */
const { auth } = NextAuth(authConfig);

const PUBLIC_PREFIXES = [
  "/store",
  "/orders",
  "/account",
  "/directions",
  "/products",
  "/order",
  "/quote",
  "/rates",
  "/profile",
  "/track",
  "/faq",
  "/about",
  "/contact",
];

function isPublicPath(path: string) {
  if (path === "/") return true;
  if (path.startsWith("/login")) return true;
  return PUBLIC_PREFIXES.some(
    (p) => path === p || path.startsWith(`${p}/`),
  );
}

const REDIRECTS: Record<string, string> = {
  "/products": "/store",
  "/order": "/store",
  "/quote": "/store",
  "/rates": "/store",
  "/profile": "/account",
  "/track": "/orders",
  "/faq": "/",
  "/about": "/",
  "/contact": "/directions",
};

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const path = req.nextUrl.pathname;
  const isLogin = path.startsWith("/login");
  const isPublic = isPublicPath(path);
  const isSuperAdminRoute = path.startsWith("/super-admin");
  const role = req.auth?.user?.role as Role | undefined;

  if (path.startsWith("/products/")) {
    return NextResponse.redirect(
      new URL(path.replace(/^\/products/, "/store"), req.nextUrl.origin),
    );
  }

  const dest = REDIRECTS[path];
  if (dest) {
    return NextResponse.redirect(new URL(dest, req.nextUrl.origin));
  }

  if (!isLoggedIn && !isPublic) {
    const url = new URL("/login", req.nextUrl.origin);
    url.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(url);
  }

  if (isLoggedIn && isLogin) {
    const home = role ? homePathForRole(role) : "/dashboard";
    return NextResponse.redirect(new URL(home, req.nextUrl.origin));
  }

  // Customers only use the public store portal — never ERP shells
  if (isLoggedIn && role === "CUSTOMER") {
    const isStaffArea =
      path.startsWith("/dashboard") ||
      path.startsWith("/super-admin") ||
      path.startsWith("/materials") ||
      path.startsWith("/customers") ||
      path.startsWith("/sales") ||
      path.startsWith("/ledger") ||
      path.startsWith("/finance") ||
      path.startsWith("/reports") ||
      path.startsWith("/settings") ||
      path.startsWith("/staff") ||
      path.startsWith("/suppliers") ||
      path.startsWith("/place-order") ||
      path.startsWith("/enquiries") ||
      path.startsWith("/web-orders") ||
      path.startsWith("/users") ||
      path.startsWith("/pricing") ||
      path.startsWith("/portal");
    if (isStaffArea) {
      return NextResponse.redirect(new URL("/store", req.nextUrl.origin));
    }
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
