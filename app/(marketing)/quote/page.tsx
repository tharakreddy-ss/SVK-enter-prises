import type { Metadata } from "next";
import { QuoteBuilder } from "@/components/marketing/quote-builder";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import { listPublicMaterials } from "@/lib/public-catalog";

export const metadata: Metadata = {
  title: "Request a quote",
  description: "Build a multi-item quote request for SVK Enterprises.",
};

type Props = { searchParams: Promise<{ add?: string }> };

export default async function QuotePage({ searchParams }: Props) {
  const { add } = await searchParams;
  const materials = listPublicMaterials();

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="Request a quote"
        description="Build your list with the same material cards as the yard store, see an indicative subtotal, and send it in one step."
      />
      <div className="portal-canvas px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <QuoteBuilder materials={materials} initialAddId={add} />
        </div>
      </div>
    </div>
  );
}
