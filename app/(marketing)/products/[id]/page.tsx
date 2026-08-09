import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityPill } from "@/components/marketing/product-catalog-browser";
import { ContactEnquiryForm } from "@/components/marketing/contact-enquiry-form";
import { formatINR } from "@/lib/mock-db/utils";
import { getPublicMaterial, listPublicMaterials } from "@/lib/public-catalog";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const material = getPublicMaterial(id);
  if (!material) return { title: "Product" };
  return {
    title: material.name,
    description: `${material.brand} · ${material.category} from SVK Enterprises`,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const material = getPublicMaterial(id);
  if (!material) notFound();

  const related = listPublicMaterials({ category: material.category })
    .filter((m) => m.id !== material.id)
    .slice(0, 4);

  const out = material.stock <= 0;

  return (
    <div className="pt-16 sm:pt-[4.25rem]">
      <div className="portal-canvas border-b border-border/70">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <Link
            href="/products"
            className="text-sm font-semibold text-primary hover:underline"
          >
            ← Back to products
          </Link>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
            <article className="card-3d card-3d-static overflow-hidden">
              <div className="relative aspect-[4/3] bg-gradient-to-b from-muted/50 to-muted/20">
                {material.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={material.imageUrl}
                    alt={material.name}
                    className="h-full w-full object-contain p-6"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-6xl drop-shadow-sm">
                    <span>{material.imageEmoji || "📦"}</span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-md bg-card/95 px-2.5 py-1 text-[11px] font-bold text-primary shadow-md ring-1 ring-border">
                  {out
                    ? "Ask availability"
                    : `${material.stock.toLocaleString("en-IN")} in stock`}
                </span>
              </div>
            </article>

            <div className="card-3d card-3d-static space-y-5 p-5 sm:p-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-primary">
                  {material.brand}
                </p>
                <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {material.name}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {material.category}
                  {material.subCategory ? ` → ${material.subCategory}` : ""} ·{" "}
                  {material.sku}
                </p>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-3 border-y border-border/70 py-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Yard rate
                  </p>
                  <p className="mt-1 text-3xl font-bold text-foreground">
                    {formatINR(material.sellingPrice)}
                    <span className="ml-2 text-sm font-medium text-muted-foreground">
                      / {material.unit}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <AvailabilityPill value={material.availability} />
                  <p className="mt-2 text-xs font-medium text-muted-foreground">
                    GST {material.gstPercent}%
                  </p>
                </div>
              </div>

              {material.description ? (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {material.description}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/quote?add=${material.id}`}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-b from-[#0d9488] to-primary px-5 text-sm font-semibold text-primary-foreground shadow-[0_8px_20px_-10px_rgba(15,118,110,0.65)]"
                >
                  Add to quote
                </Link>
                <Link
                  href="/rates"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground shadow-sm hover:bg-muted/60"
                >
                  See all rates
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="portal-canvas border-b border-border/70 px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-sm font-bold tracking-tight text-foreground">
              More in {material.category}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((m) => (
                <Link
                  key={m.id}
                  href={`/products/${m.id}`}
                  className="card-3d card-3d-interactive block"
                >
                  <div className="relative aspect-[4/3] bg-gradient-to-b from-muted/50 to-muted/20">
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
                  </div>
                  <div className="space-y-1 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-primary">
                      {m.brand}
                    </p>
                    <p className="line-clamp-2 text-[15px] font-bold leading-snug">
                      {m.name}
                    </p>
                    <p className="text-sm font-bold">{formatINR(m.sellingPrice)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card-3d card-3d-static p-5 sm:p-6">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Enquire on this material
          </h2>
          <p className="mt-2 mb-6 max-w-xl text-sm text-muted-foreground">
            We&apos;ll confirm today&apos;s stock and delivery from the yard.
          </p>
          <div className="max-w-xl">
            <ContactEnquiryForm
              source="product"
              materialId={material.id}
              materialLabel={`${material.name} (${material.sku})`}
              defaultMessage={`Need ${material.name} — please confirm rate and availability.`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
