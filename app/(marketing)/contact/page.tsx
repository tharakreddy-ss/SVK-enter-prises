import type { Metadata } from "next";
import { ContactEnquiryForm } from "@/components/marketing/contact-enquiry-form";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import { COMPANY } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${COMPANY.legalName} for cement, iron, and fertilizer enquiries.`,
};

export default function ContactPage() {
  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="Contact"
        description="Share your list — material, quantity, and when you need it. We'll confirm stock and rates from the yard."
      />
      <div className="portal-canvas px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <section className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <aside className="card-3d card-3d-static h-fit space-y-6 p-5 sm:p-6">
            <Info label="Yard" value={COMPANY.address} />
            <Info
              label="Phone"
              value={
                <a
                  href={`tel:${COMPANY.phone.replace(/\s/g, "")}`}
                  className="text-primary hover:underline"
                >
                  {COMPANY.phone}
                </a>
              }
            />
            <Info
              label="Email"
              value={
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="text-primary hover:underline"
                >
                  {COMPANY.email}
                </a>
              }
            />
            <Info label="GSTIN" value={COMPANY.gstin} />
          </aside>

          <div className="card-3d card-3d-static p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
              Send an enquiry
            </h2>
            <p className="mt-2 mb-8 text-sm text-muted-foreground">
              We typically respond the same business day.
            </p>
            <ContactEnquiryForm />
          </div>
        </section>
      </div>
    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="module-panel-title">{label}</h2>
      <div className="mt-2 text-lg font-medium text-foreground">{value}</div>
    </div>
  );
}
