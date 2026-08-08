import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  canAccessSuperAdminPortal,
  homePathForRole,
  type Role,
} from "@/lib/permissions";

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
