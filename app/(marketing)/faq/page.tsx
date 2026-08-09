import type { Metadata } from "next";
import Link from "next/link";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import { FAQ_ITEMS } from "@/lib/marketing";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Common questions about SVK Enterprises supply and quotes.",
};

export default function FaqPage() {
  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="FAQ"
        description={
          <>
            Quick answers before you call the yard. Still unsure?{" "}
            <Link href="/contact" className="font-semibold text-primary underline">
              Send an enquiry
            </Link>
            .
          </>
        }
      />
      <div className="portal-canvas px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <dl className="card-3d card-3d-static divide-y divide-border overflow-hidden">
            {FAQ_ITEMS.map((item) => (
              <div key={item.q} className="px-5 py-6 sm:px-6">
                <dt className="font-display text-lg font-semibold text-foreground">
                  {item.q}
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-muted-foreground">
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
