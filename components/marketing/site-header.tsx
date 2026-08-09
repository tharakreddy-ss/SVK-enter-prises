"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { COMPANY } from "@/lib/constants";
import { SITE_NAV, SITE_SECONDARY_NAV } from "@/lib/marketing";
import { cn } from "@/lib/helpers";

type Props = {
  customerName?: string | null;
};

export function SiteHeader({ customerName }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const onHero = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const solid = !onHero || scrolled || open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background,box-shadow,backdrop-filter] duration-300",
        solid
          ? "border-b border-border/80 bg-card/95 shadow-sm backdrop-blur-md"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[4.25rem] sm:px-6 lg:px-8">
        <Link
          href="/"
          className={cn(
            "shrink-0 font-display text-lg font-bold tracking-tight sm:text-xl",
            solid ? "text-primary" : "text-white",
          )}
        >
          {COMPANY.legalName}
        </Link>

        <nav className="hidden items-center gap-1 lg:flex xl:gap-2">
          {SITE_NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                  solid
                    ? active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    : active
                      ? "bg-white/15 text-white"
                      : "text-white/75 hover:bg-white/10 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {customerName ? (
            <Link
              href="/profile"
              className={cn(
                "max-w-[9rem] truncate rounded-lg px-2.5 py-1.5 text-sm font-medium",
                solid
                  ? "bg-primary/10 text-primary"
                  : "bg-white/15 text-white",
              )}
            >
              {customerName}
            </Link>
          ) : (
            <Link
              href="/account"
              className={cn(
                "rounded-lg px-2.5 py-1.5 text-sm font-medium",
                solid
                  ? "text-muted-foreground hover:text-foreground"
                  : "text-white/70 hover:text-white",
              )}
            >
              Sign in
            </Link>
          )}
          <Link
            href="/order"
            className={cn(
              "rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
              solid
                ? "bg-gradient-to-b from-[#0d9488] to-primary text-primary-foreground shadow-sm"
                : "bg-white text-primary shadow-sm hover:bg-white/95",
            )}
          >
            Order materials
          </Link>
          <Link
            href="/login"
            className={cn(
              "text-xs font-medium transition-colors",
              solid
                ? "text-muted-foreground hover:text-foreground"
                : "text-white/55 hover:text-white",
            )}
          >
            Staff
          </Link>
        </div>

        <button
          type="button"
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-lg md:hidden",
            solid ? "text-foreground" : "text-white",
          )}
          aria-expanded={open}
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">Menu</span>
          <div className="flex w-5 flex-col gap-1.5">
            <span
              className={cn(
                "block h-0.5 w-full rounded-full bg-current transition",
                open && "translate-y-2 rotate-45",
              )}
            />
            <span
              className={cn(
                "block h-0.5 w-full rounded-full bg-current transition",
                open && "opacity-0",
              )}
            />
            <span
              className={cn(
                "block h-0.5 w-full rounded-full bg-current transition",
                open && "-translate-y-2 -rotate-45",
              )}
            />
          </div>
        </button>
      </div>

      {open ? (
        <div className="border-t border-border/70 bg-card px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {SITE_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-foreground hover:bg-primary/10 hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
            {SITE_SECONDARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-muted-foreground hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/order"
              className="mt-2 rounded-xl bg-gradient-to-b from-[#0d9488] to-primary px-3 py-2.5 text-center text-base font-semibold text-primary-foreground"
            >
              Order materials
            </Link>
            <Link
              href="/login"
              className="rounded-lg px-3 py-2.5 text-center text-sm text-muted-foreground"
            >
              Staff portal
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
