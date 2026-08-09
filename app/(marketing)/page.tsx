import Link from "next/link";
import { HomeContactCta } from "@/components/marketing/home-contact-cta";
import { HomeProductStrip } from "@/components/marketing/home-product-strip";
import { MarketingHero } from "@/components/marketing/marketing-hero";
import { COMPANY } from "@/lib/constants";
import { formatINR } from "@/lib/mock-db/utils";
import { listPublicMaterials } from "@/lib/public-catalog";

const FEATURES = [
  {
    href: "/store",
    title: "Store",
    text: "Category → subcategory → material cards synced from ERP.",
  },
  {
    href: "/order",
    title: "Order materials",
    text: "Build a list and send it to Website Orders for staff.",
  },
  {
    href: "/orders",
    title: "My orders",
    text: "Website orders plus yard invoice history on your account.",
  },
  {
    href: "/directions",
    title: "Directions",
    text: "Map, hours, and tips for the Auto Nagar yard.",
  },
] as const;

export default function HomePage() {
  const materials = listPublicMaterials();
  const featured = materials.slice(0, 8);

  return (
    <>
      <MarketingHero />

      <section className="portal-canvas border-b border-primary/10">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <Link
                key={f.href}
                href={f.href}
                className="card-3d card-3d-interactive block border-primary/10 p-5"
              >
                <h2 className="font-display text-xl font-bold tracking-tight text-primary">
                  {f.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.text}
                </p>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            {materials.length} active materials ·{" "}
            <Link href="/profile" className="font-semibold text-primary hover:underline">
              Profile
            </Link>{" "}
            for account details
          </p>
        </div>
      </section>

      <section className="border-b border-primary/10 bg-card/70">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="module-panel-title text-primary">Featured</div>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                From the yard floor
              </h2>
            </div>
            <Link
              href="/store"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Open store →
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((m) => (
              <Link
                key={m.id}
                href={`/store/${m.id}`}
                className="card-3d card-3d-interactive block border-primary/10"
              >
                <div className="relative aspect-[4/3] bg-gradient-to-b from-primary/10 to-muted/30">
                  {m.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.imageUrl}
                      alt={m.name}
                      className="h-full w-full object-contain p-3"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-3xl">
                      {m.imageEmoji || "📦"}
                    </div>
                  )}
                  <span className="absolute left-2 top-2 rounded-md bg-card/95 px-2 py-0.5 text-[10px] font-bold text-primary shadow-md ring-1 ring-border">
                    {m.stock <= 0
                      ? "Ask availability"
                      : `${m.stock.toLocaleString("en-IN")} in stock`}
                  </span>
                </div>
                <div className="space-y-2 p-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-primary">
                      {m.brand}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug">
                      {m.name}
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-base font-bold text-primary">
                      {formatINR(m.sellingPrice)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      GST {m.gstPercent}%
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <HomeProductStrip />

      <section className="portal-canvas">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Built around the yard
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {COMPANY.legalName} trades from Auto Nagar, Guntur. Online orders
            land in the same Admin / Super Admin portals your staff already use.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/faq"
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Help
            </Link>
            <span className="text-border">·</span>
            <Link
              href="/about"
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              About us
            </Link>
          </div>
        </div>
      </section>

      <HomeContactCta />
    </>
  );
}
