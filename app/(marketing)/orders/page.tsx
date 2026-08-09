import type { Metadata } from "next";
import Link from "next/link";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import { formatINR } from "@/lib/mock-db/utils";
import { getCustomerSession } from "@/lib/customer-auth";
import { getCustomerPurchaseHistory } from "@/lib/mock-api/web-orders";
import { cn } from "@/lib/helpers";

export const metadata: Metadata = {
  title: "My orders",
  description: "Website and yard order history for your SVK account.",
};

export default async function OrdersPage() {
  const customer = await getCustomerSession();
  const history = customer
    ? getCustomerPurchaseHistory(customer.id)
    : [];

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="My orders"
        description="Website material orders plus yard invoices — the same customer record staff see in Admin / Super Admin."
      />
      <div className="portal-canvas px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {!customer ? (
            <div className="card-3d card-3d-static border-primary/15 px-6 py-12 text-center">
              <p className="text-muted-foreground">
                Sign in to view order history.
              </p>
              <Link
                href="/account"
                className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-b from-[#0d9488] to-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Sign in
              </Link>
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-primary/25 bg-card px-6 py-14 text-center text-sm text-muted-foreground">
              No orders yet.{" "}
              <Link href="/order" className="font-semibold text-primary underline">
                Order materials
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {history.map((row) => (
                <li
                  key={`${row.kind}-${row.id}`}
                  className="card-3d card-3d-static border-primary/10 px-4 py-4 sm:px-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-lg font-bold text-foreground">
                        {row.reference}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {row.title} ·{" "}
                        {new Date(row.date).toLocaleString("en-IN")} ·{" "}
                        {row.kind === "web" ? "Website" : "Yard invoice"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">
                        {formatINR(row.amount)}
                      </p>
                      <span
                        className={cn(
                          "mt-1 inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold",
                          row.kind === "web"
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {row.status}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
