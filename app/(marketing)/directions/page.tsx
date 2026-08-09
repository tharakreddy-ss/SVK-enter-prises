import type { Metadata } from "next";
import { MarketingPageHero } from "@/components/marketing/marketing-page-hero";
import { COMPANY } from "@/lib/constants";
import { STORE_HOURS } from "@/lib/marketing";

export const metadata: Metadata = {
  title: "Directions",
  description: `Directions to ${COMPANY.legalName} yard in Auto Nagar, Guntur.`,
};

const MAP_QUERY = encodeURIComponent(COMPANY.address);
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`;
const EMBED_URL = `https://maps.google.com/maps?q=${MAP_QUERY}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

export default function DirectionsPage() {
  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <MarketingPageHero
        title="Directions"
        description="Find the SVK Enterprises yard — Auto Nagar, Guntur. Call ahead for large loads."
      />
      <div className="portal-canvas px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            <div className="card-3d card-3d-static border-primary/15 p-5 sm:p-6">
              <div className="module-panel-title text-primary">Yard address</div>
              <p className="mt-3 text-lg font-semibold text-foreground">
                {COMPANY.address}
              </p>
              <a
                href={`tel:${COMPANY.phone.replace(/\s/g, "")}`}
                className="mt-3 block text-primary hover:underline"
              >
                {COMPANY.phone}
              </a>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-b from-[#0d9488] to-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Open in Google Maps
              </a>
            </div>

            <div className="card-3d card-3d-static border-primary/15 p-5 sm:p-6">
              <div className="module-panel-title text-primary">Open hours</div>
              <ul className="mt-3 space-y-2">
                {STORE_HOURS.map((row) => (
                  <li
                    key={row.day}
                    className="flex items-center justify-between gap-3 border-b border-border/60 py-2 text-sm last:border-0"
                  >
                    <span className="font-medium text-foreground">{row.day}</span>
                    <span className="text-muted-foreground">{row.hours}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-3d card-3d-static border-primary/15 p-5 sm:p-6">
              <div className="module-panel-title text-primary">Tips</div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                <li>Share vehicle type when ordering heavy iron or cement.</li>
                <li>Bring GSTIN for tax invoice at dispatch.</li>
                <li>
                  Place online orders first — staff prepare under Website Orders.
                </li>
              </ul>
            </div>
          </div>

          <div className="card-3d card-3d-static overflow-hidden border-primary/15">
            <iframe
              title="SVK Enterprises yard map"
              src={EMBED_URL}
              className="h-[28rem] w-full border-0 lg:h-full min-h-[28rem]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
