import type { Metadata } from "next";
import { TrackEnquiryForm } from "@/components/marketing/track-enquiry-form";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";

export const metadata: Metadata = {
  title: "Track enquiry",
  description: "Look up your SVK Enterprises quote or contact enquiry status.",
};

type Props = { searchParams: Promise<{ ref?: string }> };

export default async function TrackPage({ searchParams }: Props) {
  const { ref } = await searchParams;

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="Track enquiry"
        description="Enter your reference (ENQ-XXXX) or the phone number used on the request."
      />
      <div className="portal-canvas px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <TrackEnquiryForm initialRef={ref ?? ""} />
        </div>
      </div>
    </div>
  );
}
