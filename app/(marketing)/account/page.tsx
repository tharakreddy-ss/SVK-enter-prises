import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CustomerSignInForm } from "@/components/marketing/customer-sign-in-form";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import { getCustomerSession } from "@/lib/customer-auth";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Customer account sign in for SVK Enterprises.",
};

export default async function AccountPage() {
  const customer = await getCustomerSession();
  if (customer) redirect("/profile");

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="Sign in"
        description="Access profile, place material orders, and view order history mapped to the yard ERP."
      />
      <div className="portal-canvas px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md">
          <CustomerSignInForm />
        </div>
      </div>
    </div>
  );
}
