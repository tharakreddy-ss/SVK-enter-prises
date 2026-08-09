import type { Metadata } from "next";
import { ProductCatalogBrowser } from "@/components/marketing/product-catalog-browser";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import { getPublicSellableTree } from "@/lib/public-catalog";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Browse cement, iron, fertilizers and more from SVK Enterprises in Guntur.",
};

export default function ProductsPage() {
  const tree = getPublicSellableTree();

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="Products"
        description="Walk the same category → sub category → material map as our yard counter. Pick a line, check stock, and add it to your quote."
      />
      <div className="portal-canvas px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <ProductCatalogBrowser tree={tree} />
        </div>
      </div>
    </div>
  );
}
