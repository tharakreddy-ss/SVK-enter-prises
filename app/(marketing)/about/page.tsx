import type { Metadata } from "next";
import Image from "next/image";
import { COMPANY } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About",
  description: `About ${COMPANY.legalName} — cement, iron, and fertilizer trading in Guntur.`,
};

export default function AboutPage() {
  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <section className="relative min-h-[42vh] overflow-hidden sm:min-h-[48vh]">
        <Image
          src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=2000&q=80"
          alt="Workers handling materials at an industrial site"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1620] via-[#0b1620]/50 to-[#0b1620]/20" />
        <div className="relative z-10 mx-auto flex min-h-[42vh] max-w-7xl items-end px-4 pb-12 sm:min-h-[48vh] sm:px-6 sm:pb-14 lg:px-8">
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            About {COMPANY.legalName}
          </h1>
        </div>
      </section>

      <section className="portal-canvas px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="card-3d card-3d-static max-w-3xl space-y-6 p-6 text-base leading-relaxed text-muted-foreground sm:p-8 sm:text-lg">
            <p>
              We trade the materials that keep Guntur&apos;s builds and farms
              moving — {COMPANY.tagline.toLowerCase()}. From the yard in Auto
              Nagar, we work with contractors, dealers, and growers who need
              clear pricing and loads that show up when promised.
            </p>
            <p>
              Our focus is straightforward supply: stock you can verify, rates
              you can act on, and paperwork that matches the delivery. Whether
              you&apos;re pouring a slab, cutting steel, or feeding a season of
              crops, the same counter handles the enquiry.
            </p>
            <p>
              Visit us at {COMPANY.address}, call{" "}
              <a
                href={`tel:${COMPANY.phone.replace(/\s/g, "")}`}
                className="font-semibold text-primary underline-offset-2 hover:underline"
              >
                {COMPANY.phone}
              </a>
              , or write to{" "}
              <a
                href={`mailto:${COMPANY.email}`}
                className="font-semibold text-primary underline-offset-2 hover:underline"
              >
                {COMPANY.email}
              </a>
              .
            </p>
          </div>

          <dl className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { label: "Location", value: "Auto Nagar, Guntur" },
              { label: "Lines", value: COMPANY.tagline },
              { label: "GSTIN", value: COMPANY.gstin },
            ].map((item) => (
              <div key={item.label} className="card-3d card-3d-static p-5">
                <dt className="module-panel-title">{item.label}</dt>
                <dd className="mt-2 font-display text-xl font-semibold text-foreground">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
