"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Layers, ShoppingBag, Search } from "lucide-react";
import type { PublicMaterial, PublicSellableTree } from "@/lib/public-catalog";
import { availabilityLabel } from "@/lib/public-catalog";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";
import { Button } from "@/components/ui/button";

/** Theme-aligned accents (primary family — matches ERP Place Order mapping UI) */
const ACCENTS = [
  "bg-primary",
  "bg-teal-700",
  "bg-cyan-700",
  "bg-emerald-700",
  "bg-sky-700",
] as const;

type FloorItem = {
  material: PublicMaterial;
  categoryId: string;
  categoryName: string;
  subCategoryId: string;
  subCategoryName: string;
};

type Props = {
  tree: PublicSellableTree;
  initialCategoryId?: string;
};

export function ProductCatalogBrowser({
  tree,
  initialCategoryId = "all",
}: Props) {
  const [categoryId, setCategoryId] = useState(
    initialCategoryId || tree[0]?.id || "all",
  );
  const [subCategoryId, setSubCategoryId] = useState("all");
  const [query, setQuery] = useState("");

  const totalMaterials = useMemo(
    () =>
      tree.reduce(
        (n, c) =>
          n + c.subCategories.reduce((m, s) => m + s.materials.length, 0),
        0,
      ),
    [tree],
  );

  const categoryCards = useMemo(
    () =>
      tree.map((c, i) => ({
        id: c.id,
        name: c.name,
        count: c.subCategories.reduce((n, s) => n + s.materials.length, 0),
        accent: ACCENTS[i % ACCENTS.length],
      })),
    [tree],
  );

  const selectedCategory = tree.find((c) => c.id === categoryId) ?? null;

  const subCategoryCards = useMemo(() => {
    const source =
      categoryId === "all"
        ? tree.flatMap((c, ci) =>
            c.subCategories.map((s) => ({
              id: s.id,
              name: s.name,
              categoryId: c.id,
              categoryName: c.name,
              count: s.materials.length,
              accent: ACCENTS[ci % ACCENTS.length],
            })),
          )
        : (selectedCategory?.subCategories ?? []).map((s, i) => ({
            id: s.id,
            name: s.name,
            categoryId: selectedCategory!.id,
            categoryName: selectedCategory!.name,
            count: s.materials.length,
            accent: ACCENTS[i % ACCENTS.length],
          }));
    return source.filter((s) => s.count > 0);
  }, [tree, categoryId, selectedCategory]);

  const floorItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: FloorItem[] = [];
    for (const cat of tree) {
      if (categoryId !== "all" && cat.id !== categoryId) continue;
      for (const sub of cat.subCategories) {
        if (subCategoryId !== "all" && sub.id !== subCategoryId) continue;
        for (const material of sub.materials) {
          if (q) {
            const hay =
              `${material.name} ${material.brand} ${material.sku}`.toLowerCase();
            if (!hay.includes(q)) continue;
          }
          items.push({
            material,
            categoryId: cat.id,
            categoryName: cat.name,
            subCategoryId: sub.id,
            subCategoryName: sub.name,
          });
        }
      }
    }
    return items;
  }, [tree, categoryId, subCategoryId, query]);

  function selectCategory(id: string) {
    setCategoryId(id);
    setSubCategoryId("all");
  }

  function selectSubCategory(id: string, parentCategoryId: string) {
    if (categoryId === "all") setCategoryId(parentCategoryId);
    setSubCategoryId(id);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-[var(--shadow-soft)] ring-1 ring-primary/5">
      {/* Categories + search */}
      <div className="border-b border-primary/10 bg-gradient-to-br from-primary/[0.07] via-card to-card px-4 py-4 md:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="module-panel-title text-primary">Yard store</div>
            <p className="mt-1 text-sm text-muted-foreground">
              Category → sub category → material — same mapping as Place Order
            </p>
          </div>
          <label className="relative block w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/70" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, brand, SKU"
              className="field-control border-primary/20 bg-card pl-9 focus:border-primary"
            />
          </label>
        </div>

        <div className="mt-4">
          <div className="module-panel-title mb-2">Categories</div>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => selectCategory("all")}
              className={cn(
                "card-3d flex min-w-[11rem] shrink-0 items-center justify-between gap-3 px-4 py-3 text-left sm:min-w-[12.5rem]",
                categoryId === "all"
                  ? "border-primary bg-gradient-to-br from-primary to-[#0d9488] text-primary-foreground shadow-[var(--shadow-lift)]"
                  : "card-3d-interactive",
              )}
            >
              <span className="text-sm font-semibold">All</span>
              <span
                className={cn(
                  "rounded-md px-2 py-0.5 text-xs font-semibold",
                  categoryId === "all"
                    ? "bg-white/20"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {totalMaterials}
              </span>
            </button>
            {categoryCards.map((cat) => {
              const active = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat.id)}
                  className={cn(
                    "card-3d flex min-w-[12.5rem] shrink-0 items-center gap-3 px-4 py-3 text-left sm:min-w-[14rem]",
                    active
                      ? "border-primary/50 bg-primary/10 ring-2 ring-primary/25 shadow-[var(--shadow-lift)]"
                      : "card-3d-interactive",
                  )}
                >
                  <span
                    className={cn(
                      "h-9 w-1.5 shrink-0 rounded-full shadow-sm",
                      cat.accent,
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-sm font-semibold text-foreground",
                        active && "text-primary",
                      )}
                    >
                      {cat.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {cat.count} materials
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex min-h-[32rem] flex-col md:min-h-[40rem] md:flex-row">
        {/* Sub categories — horizontal on mobile, sidebar on desktop */}
        <aside className="flex shrink-0 flex-col border-b border-primary/10 bg-primary/[0.04] md:w-56 md:border-b-0 md:border-r lg:w-60">
          <div className="flex items-center justify-between gap-2 border-b border-primary/10 px-3 py-2.5">
            <div className="min-w-0">
              <div className="module-panel-title text-primary">Sub categories</div>
              <p className="truncate text-[11px] font-medium text-muted-foreground">
                {selectedCategory ? selectedCategory.name : "All categories"}
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-7 shrink-0 px-2 text-[11px]"
              onClick={() => setSubCategoryId("all")}
              disabled={subCategoryId === "all"}
            >
              All
            </Button>
          </div>

          <div className="flex gap-2 overflow-x-auto p-2 md:block md:max-h-none md:flex-1 md:space-y-1 md:overflow-y-auto">
            {subCategoryCards.length === 0 ? (
              <div className="w-full rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                No sub categories
              </div>
            ) : (
              subCategoryCards.map((sub) => {
                const active = subCategoryId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => selectSubCategory(sub.id, sub.categoryId)}
                    className={cn(
                      "flex min-w-[11rem] shrink-0 items-start gap-2.5 rounded-xl border px-2.5 py-2 text-left transition md:min-w-0 md:w-full",
                      active
                        ? "border-primary/40 bg-primary/10 shadow-sm"
                        : "border-transparent bg-card/80 hover:bg-muted/70 md:bg-transparent",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white shadow-sm",
                        sub.accent,
                      )}
                    >
                      <Layers className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-sm font-semibold leading-tight text-foreground",
                          active && "text-primary",
                        )}
                      >
                        {sub.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                        {sub.categoryName} · {sub.count}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Materials grid */}
        <div className="min-h-0 flex-1 bg-[color-mix(in_srgb,var(--background)_70%,color-mix(in_srgb,var(--primary)_6%,white))] p-4 md:p-5">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-foreground">
                Materials
              </h2>
              <p className="text-xs text-muted-foreground">
                {floorItems.length} item{floorItems.length === 1 ? "" : "s"}{" "}
                matching the current mapping
              </p>
            </div>
            <Link
              href="/order"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#0d9488] to-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Order materials
            </Link>
          </div>

          {tree.length === 0 ? (
            <EmptyState text="No materials available yet." />
          ) : floorItems.length === 0 ? (
            <EmptyState text="No materials for this category / sub category." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {floorItems.map((item, index) => (
                  <PublicMaterialCard
                    key={item.material.id}
                    item={item}
                    index={index}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function PublicMaterialCard({
  item,
  index,
}: {
  item: FloorItem;
  index: number;
}) {
  const m = item.material;
  const out = m.stock <= 0;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.2) }}
      whileHover={{ y: -4 }}
      className="card-3d card-3d-interactive"
    >
      <Link href={`/store/${m.id}`} className="block">
        <div className="relative aspect-[4/3] bg-gradient-to-b from-primary/10 to-muted/30">
          {m.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={m.imageUrl}
              alt={m.name}
              className="h-full w-full object-contain p-3"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-3xl drop-shadow-sm">
              <span>{m.imageEmoji || "📦"}</span>
            </div>
          )}
          <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-md bg-card/95 px-2 py-0.5 text-[10px] font-bold text-primary shadow-md ring-1 ring-border">
            {out
              ? "Ask availability"
              : `${m.stock.toLocaleString("en-IN")} in stock`}
          </span>
        </div>

        <div className="space-y-2 p-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-primary">
              {m.brand}
            </div>
            <div className="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug text-foreground">
              {m.name}
            </div>
            <div className="mt-1 truncate text-[10px] font-medium text-muted-foreground">
              {item.categoryName} → {item.subCategoryName}
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div className="text-base font-bold text-foreground">
              {formatINR(m.sellingPrice)}
              <span className="ml-1 text-[11px] font-medium text-muted-foreground">
                / {m.unit}
              </span>
            </div>
            <div className="text-xs font-medium text-muted-foreground">
              GST {m.gstPercent}%
            </div>
          </div>
        </div>
      </Link>

      <div className="border-t border-border/60 p-3 pt-2">
        {out ? (
          <Button
            type="button"
            className="h-9 w-full text-xs"
            variant="secondary"
            size="sm"
            disabled
          >
            Out of stock
          </Button>
        ) : (
          <Link
            href={`/order?add=${m.id}`}
            className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#0d9488] to-primary px-3 text-xs font-medium text-primary-foreground shadow-[0_8px_20px_-10px_rgba(15,118,110,0.65)] transition hover:from-[#14b8a6] hover:to-[#0f766e]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to order
          </Link>
        )}
      </div>
    </motion.article>
  );
}

export function AvailabilityPill({
  value,
}: {
  value: PublicMaterial["availability"];
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-1 text-xs font-semibold",
        value === "in_stock" && "bg-emerald-50 text-emerald-800",
        value === "limited" && "bg-amber-50 text-amber-800",
        value === "ask" && "bg-slate-100 text-slate-600",
      )}
    >
      {availabilityLabel(value)}
    </span>
  );
}
