import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  canAccessSuperAdminPortal,
  homePathForRole,
  type Role,
} from "@/lib/permissions";

const PUBLIC_PREFIXES = [
  "/store",
  "/products", // legacy redirect target still public
  "/order",
  "/quote",
  "/rates",
  "/orders",
  "/profile",
  "/directions",
  "/account",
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

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const path = req.nextUrl.pathname;
  const isLogin = path.startsWith("/login");
  const isPublic = isPublicPath(path);
  const isSuperAdminRoute = path.startsWith("/super-admin");
  const role = req.auth?.user?.role as Role | undefined;

  // Legacy customer URL redirects
  if (path === "/products" || path.startsWith("/products/")) {
    const dest = path.replace(/^\/products/, "/store");
    return NextResponse.redirect(new URL(dest, req.nextUrl.origin));
  }
  if (path === "/quote") {
    const add = req.nextUrl.searchParams.get("add");
    const url = new URL("/order", req.nextUrl.origin);
    if (add) url.searchParams.set("add", add);
    return NextResponse.redirect(url);
  }
  if (path === "/rates") {
    return NextResponse.redirect(new URL("/store", req.nextUrl.origin));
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
