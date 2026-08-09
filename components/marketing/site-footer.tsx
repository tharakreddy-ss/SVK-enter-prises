import Link from "next/link";
import { COMPANY } from "@/lib/constants";
import { SITE_NAV, SITE_SECONDARY_NAV } from "@/lib/marketing";

export function SiteFooter() {
  return (
    <footer className="border-t border-primary/20 bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <p className="font-display text-2xl font-bold tracking-tight text-white">
            {COMPANY.legalName}
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
            {COMPANY.tagline}. Customer store mapped to Admin & Super Admin
            Website Orders.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Customer portal
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
            {SITE_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            {SITE_SECONDARY_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Reach us
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
            <li>{COMPANY.address}</li>
            <li>
              <a
                href={`tel:${COMPANY.phone.replace(/\s/g, "")}`}
                className="transition-colors hover:text-white"
              >
                {COMPANY.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${COMPANY.email}`}
                className="transition-colors hover:text-white"
              >
                {COMPANY.email}
              </a>
            </li>
            <li>
              <Link href="/directions" className="text-primary hover:underline">
                Get directions
              </Link>
            </li>
            <li className="text-slate-500">GSTIN {COMPANY.gstin}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {COMPANY.legalName}. All rights reserved.
      </div>
    </footer>
  );
}
