import type { Metadata } from "next";
import { RatesTable } from "@/components/marketing/rates-table";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import {
  listPublicCategories,
  listPublicMaterials,
} from "@/lib/public-catalog";

export const metadata: Metadata = {
  title: "Today's rates",
  description:
    "Indicative selling rates for SVK Enterprises materials in Guntur.",
};

export default function RatesPage() {
  const materials = listPublicMaterials();
  const categories = listPublicCategories();

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="Today's rates"
        description="Selling rates from the yard catalog in the same card layout as Place Order. Confirm before dispatch — market stock can move."
      />
      <div className="portal-canvas px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <RatesTable materials={materials} categories={categories} />
        </div>
      </div>
    </div>
  );
}
