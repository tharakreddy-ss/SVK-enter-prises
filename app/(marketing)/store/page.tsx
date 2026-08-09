import type { Metadata } from "next";
import Link from "next/link";
import { ProductCatalogBrowser } from "@/components/marketing/product-catalog-browser";
import { getPublicSellableTree } from "@/lib/public-catalog";
import { getCustomerSession } from "@/lib/customer-auth";

export const metadata: Metadata = {
  title: "Store",
  description:
    "Browse SVK Enterprises yard materials by category and subcategory.",
};

export default async function StorePage() {
  const tree = getPublicSellableTree();
  const customer = await getCustomerSession();

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <section className="relative overflow-hidden border-b border-primary/15 bg-gradient-to-br from-primary via-[#0f766e] to-[#0b4f4a] text-primary-foreground">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(600px 240px at 85% 10%, rgba(255,255,255,0.25), transparent 55%)",
          }}
          aria-hidden
        />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-12 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
              Yard catalog
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Store
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Shop the same category → subcategory → material map used at the
              counter. Rates and stock sync from the ERP.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/order"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-5 text-sm font-semibold text-primary shadow-sm"
            >
              Order materials
            </Link>
            <Link
              href="/directions"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/30"
            >
              Yard directions
            </Link>
          </div>
        </div>
        {customer ? (
          <div className="relative border-t border-white/15 bg-black/10 px-4 py-2.5 text-sm text-white/90 sm:px-6 lg:px-8">
            Signed in as <strong>{customer.name}</strong> · orders go to Admin /
            Super Admin Website Orders
          </div>
        ) : (
          <div className="relative border-t border-white/15 bg-black/10 px-4 py-2.5 text-sm text-white/90 sm:px-6 lg:px-8">
            <Link href="/account" className="font-semibold underline">
              Sign in
            </Link>{" "}
            to place material orders and view history.
          </div>
        )}
      </section>

      <div className="portal-canvas px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <ProductCatalogBrowser tree={tree} />
        </div>
      </div>
    </div>
  );
}
