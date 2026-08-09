"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { PublicMaterial } from "@/lib/public-catalog";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";

const ACCENTS = [
  "bg-teal-600",
  "bg-sky-600",
  "bg-amber-600",
  "bg-rose-600",
  "bg-violet-600",
] as const;

type Props = {
  materials: PublicMaterial[];
  categories: { id: string; name: string; count: number }[];
};

export function RatesTable({ materials, categories }: Props) {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return materials.filter((m) => {
      if (category && m.category !== category) return false;
      if (!q) return true;
      return `${m.name} ${m.brand} ${m.sku}`.toLowerCase().includes(q);
    });
  }, [materials, category, query]);

  const updatedAt = materials.reduce(
    (latest, m) => (m.lastUpdated > latest ? m.lastUpdated : latest),
    "",
  );

  return (
    <div className="space-y-5">
      <div className="card-3d card-3d-static p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rates"
            className="field-control max-w-md bg-background"
          />
          {updatedAt ? (
            <p className="text-xs font-medium text-muted-foreground">
              Catalog · {new Date(updatedAt).toLocaleString("en-IN")}
            </p>
          ) : null}
        </div>

        <div className="module-panel-title mb-2 mt-4">Categories</div>
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory("")}
            className={cn(
              "card-3d flex min-w-[10rem] shrink-0 items-center justify-between gap-3 px-4 py-3 text-left",
              !category
                ? "border-primary bg-gradient-to-br from-primary to-[#0d9488] text-primary-foreground shadow-[var(--shadow-lift)]"
                : "card-3d-interactive",
            )}
          >
            <span className="text-sm font-semibold">All</span>
            <span
              className={cn(
                "rounded-md px-2 py-0.5 text-xs font-semibold",
                !category ? "bg-white/20" : "bg-muted text-muted-foreground",
              )}
            >
              {materials.length}
            </span>
          </button>
          {categories.map((c, i) => {
            const active = category === c.name;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.name)}
                className={cn(
                  "card-3d flex min-w-[12rem] shrink-0 items-center gap-3 px-4 py-3 text-left",
                  active
                    ? "border-primary/50 bg-primary/10 ring-2 ring-primary/25 shadow-[var(--shadow-lift)]"
                    : "card-3d-interactive",
                )}
              >
                <span
                  className={cn(
                    "h-9 w-1.5 shrink-0 rounded-full",
                    ACCENTS[i % ACCENTS.length],
                  )}
                />
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block truncate text-sm font-semibold",
                      active && "text-primary",
                    )}
                  >
                    {c.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {c.count} materials
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {rows.map((m, index) => (
            <motion.article
              key={m.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.015, 0.18) }}
              whileHover={{ y: -4 }}
              className="card-3d card-3d-interactive"
            >
              <Link href={`/products/${m.id}`} className="block">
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
                    <div className="mt-1 text-[10px] text-muted-foreground">
                      {m.category}
                      {m.subCategory ? ` → ${m.subCategory}` : ""}
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-base font-bold">
                      {formatINR(m.sellingPrice)}
                      <span className="ml-1 text-[11px] font-medium text-muted-foreground">
                        / {m.unit}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      GST {m.gstPercent}%
                    </div>
                  </div>
                </div>
              </Link>
              <div className="border-t border-border/60 p-3 pt-2">
                <Link
                  href={`/quote?add=${m.id}`}
                  className="inline-flex h-9 w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#0d9488] to-primary text-xs font-medium text-primary-foreground"
                >
                  Add to quote
                </Link>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center text-sm text-muted-foreground">
          No rates match your filters.
        </div>
      ) : null}

      <p className="text-xs text-muted-foreground">
        Indicative yard rates — confirm before dispatch. Taxes as applicable.
      </p>
    </div>
  );
}
