import type { Metadata } from "next";
import Link from "next/link";
import { CustomerProfileForm } from "@/components/marketing/customer-profile-form";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import { getCustomerSession } from "@/lib/customer-auth";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your SVK Enterprises customer profile.",
};

export default async function ProfilePage() {
  const customer = await getCustomerSession();

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="Profile"
        description="Manage your yard account details used for website orders and invoices."
      />
      <div className="portal-canvas px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {customer ? (
            <CustomerProfileForm customer={customer} />
          ) : (
            <div className="card-3d card-3d-static border-primary/15 px-6 py-12 text-center">
              <p className="text-muted-foreground">
                Sign in to view and edit your profile.
              </p>
              <Link
                href="/account"
                className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-b from-[#0d9488] to-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Sign in
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
