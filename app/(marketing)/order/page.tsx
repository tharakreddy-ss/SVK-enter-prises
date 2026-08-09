import type { Metadata } from "next";
import { OrderMaterialsBuilder } from "@/components/marketing/order-materials-builder";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import { getCustomerSession } from "@/lib/customer-auth";
import { listPublicMaterials } from "@/lib/public-catalog";

export const metadata: Metadata = {
  title: "Order materials",
  description: "Place a material order with SVK Enterprises yard store.",
};

type Props = { searchParams: Promise<{ add?: string }> };

export default async function OrderPage({ searchParams }: Props) {
  const { add } = await searchParams;
  const materials = listPublicMaterials();
  const customer = await getCustomerSession();

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="Order materials"
        description="Build your list from the yard catalog. Submitted orders sync to Admin and Super Admin Website Orders for confirmation and dispatch."
      />
      <div className="portal-canvas px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <OrderMaterialsBuilder
            materials={materials}
            initialAddId={add}
            signedIn={!!customer}
            customerName={customer?.name}
          />
        </div>
      </div>
    </div>
  );
}
