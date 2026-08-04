"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { ChevronDown, Search, Tags } from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { MaterialThumb } from "@/components/modules/material-image-upload";
import { MaterialRowActions } from "@/components/modules/material-row-actions";
import { MaterialDeleteDialog } from "@/components/modules/material-delete-dialog";
import { PriceDetailDrawer } from "@/components/modules/price-detail-drawer";
import { PriceUpdateDialog } from "@/components/modules/price-update-dialog";
import { PrintActions } from "@/components/print/print-actions";
import { formatINR } from "@/lib/mock-db/utils";
import {
  getMaterialPriceDetail,
  getPricingModuleData,
} from "@/services/modules.service";
import {
  deleteMaterial,
  updateMaterialPrice,
} from "@/lib/mock-api/materials";
import type { PriceUpdateInput } from "@/lib/validations/price-update";
import type { MaterialInventoryRow } from "@/types/dashboard";
import { cn } from "@/lib/helpers";

type ModuleData = ReturnType<typeof getPricingModuleData>;
type CategoryBlock = ModuleData["categories"][number];

type Props = {
  data: ModuleData;
};

export function PricingModule({ data }: Props) {
  const [moduleData, setModuleData] = useState(data);
  const [openCategory, setOpenCategory] = useState<string>(
    data.categories[0]?.category ?? "Cement",
  );
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("all");
  const [gst, setGst] = useState("all");
  const [status, setStatus] = useState("all");
  const [viewId, setViewId] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<MaterialInventoryRow | null>(null);
  const [deleteRow, setDeleteRow] = useState<MaterialInventoryRow | null>(null);

  function refresh() {
    setModuleData(getPricingModuleData());
  }

  const activeCategory = moduleData.categories.find(
    (c) => c.category === openCategory,
  );

  const brands = useMemo(() => {
    const set = new Set((activeCategory?.items ?? []).map((i) => i.brand));
    return [...set].sort();
  }, [activeCategory]);

  const gstOptions = useMemo(() => {
    const set = new Set((activeCategory?.items ?? []).map((i) => i.gstPercent));
    return [...set].sort((a, b) => a - b);
  }, [activeCategory]);

  const filteredItems = useMemo(() => {
    let rows = activeCategory?.items ?? [];
    const q = query.trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.brand.toLowerCase().includes(q),
      );
    }
    if (brand !== "all") rows = rows.filter((r) => r.brand === brand);
    if (gst !== "all") rows = rows.filter((r) => r.gstPercent === Number(gst));
    if (status !== "all") rows = rows.filter((r) => r.status === status);
    return rows;
  }, [activeCategory, query, brand, gst, status]);

  const detail = viewId ? getMaterialPriceDetail(viewId) : null;

  function toggleCategory(category: string) {
    setOpenCategory((prev) => (prev === category ? "" : category));
    setQuery("");
    setBrand("all");
    setGst("all");
    setStatus("all");
  }

  function handlePriceUpdate(id: string, values: PriceUpdateInput) {
    try {
      updateMaterialPrice(id, values);
      refresh();
      setEditRow(null);
      toast.success("Price updated successfully. Synced to Materials & mobile API.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update price",
      );
    }
  }

  function handleDelete(id: string) {
    try {
      deleteMaterial(id);
      refresh();
      setDeleteRow(null);
      if (viewId === id) setViewId(null);
      toast.success("Material deleted from Pricing and Materials.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete material",
      );
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6">
      <ModuleHeader
        title="Price Management"
        description="Centralized selling & purchase prices from the shared Materials inventory — single source of truth for ERP and the customer mobile app."
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Pricing" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PrintActions
              document={{
                title: "Price List",
                subtitle: "Current purchase & selling prices",
                sections: [
                  {
                    columns: [
                      { key: "name", header: "Material" },
                      { key: "brand", header: "Brand" },
                      { key: "category", header: "Category" },
                      { key: "purchase", header: "Purchase", align: "right" },
                      { key: "selling", header: "Selling", align: "right" },
                      { key: "gst", header: "GST" },
                      { key: "status", header: "Status" },
                    ],
                    rows: moduleData.categories.flatMap((c) =>
                      c.items.map((i) => ({
                        name: i.name,
                        brand: i.brand,
                        category: c.label,
                        purchase: formatINR(i.purchasePrice),
                        selling: formatINR(i.sellingPrice),
                        gst: `${i.gstPercent}%`,
                        status: i.status,
                      })),
                    ),
                  },
                ],
              }}
            />
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground shadow-[var(--shadow-soft)]">
              <Tags className="h-3.5 w-3.5 text-primary" />
              Master source · API `/api/pricing`
            </div>
          </div>
        }
      />

      <div className="space-y-3">
        {moduleData.categories.map((block) => (
          <CategoryAccordion
            key={block.category}
            block={block}
            open={openCategory === block.category}
            onToggle={() => toggleCategory(block.category)}
          >
            {openCategory === block.category ? (
              <CategoryPricingPanel
                items={filteredItems}
                brands={brands}
                gstOptions={gstOptions}
                query={query}
                setQuery={setQuery}
                brand={brand}
                setBrand={setBrand}
                gst={gst}
                setGst={setGst}
                status={status}
                setStatus={setStatus}
                onView={(row) => setViewId(row.id)}
                onEdit={(row) => setEditRow(row)}
                onDelete={(row) => setDeleteRow(row)}
              />
            ) : null}
          </CategoryAccordion>
        ))}
      </div>

      <PriceDetailDrawer
        open={!!viewId && !!detail}
        detail={detail}
        onClose={() => setViewId(null)}
      />

      <PriceUpdateDialog
        open={!!editRow}
        material={editRow}
        onClose={() => setEditRow(null)}
        onSave={handlePriceUpdate}
      />

      <MaterialDeleteDialog
        open={!!deleteRow}
        material={deleteRow}
        onClose={() => setDeleteRow(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function CategoryAccordion({
  block,
  open,
  onToggle,
  children,
}: {
  block: CategoryBlock;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      layout
      className="overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-soft)]"
    >
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-muted/40",
          open && "border-b border-border bg-primary/5",
        )}
      >
        <div className="flex items-center gap-3">
          <motion.span
            animate={{ rotate: open ? 0 : -90 }}
            transition={{ duration: 0.25 }}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary"
          >
            <ChevronDown className="h-4 w-4" />
          </motion.span>
          <div>
            <div className="text-base font-semibold tracking-tight">
              {block.label}{" "}
              <span className="text-sm font-medium text-muted-foreground">
                ({block.count} Products)
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              Shared inventory · live prices
            </div>
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-4 md:p-5">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

function CategoryPricingPanel({
  items,
  brands,
  gstOptions,
  query,
  setQuery,
  brand,
  setBrand,
  gst,
  setGst,
  status,
  setStatus,
  onView,
  onEdit,
  onDelete,
}: {
  items: MaterialInventoryRow[];
  brands: string[];
  gstOptions: number[];
  query: string;
  setQuery: (v: string) => void;
  brand: string;
  setBrand: (v: string) => void;
  gst: string;
  setGst: (v: string) => void;
  status: string;
  setStatus: (v: string) => void;
  onView: (row: MaterialInventoryRow) => void;
  onEdit: (row: MaterialInventoryRow) => void;
  onDelete: (row: MaterialInventoryRow) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/30 p-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search materials…"
            className="h-10 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:shrink-0">
          <Select value={brand} onChange={setBrand} className="w-full sm:min-w-[140px]">
            <option value="all">Brand</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </Select>
          <Select value={gst} onChange={setGst} className="w-full sm:min-w-[120px]">
            <option value="all">GST</option>
            {gstOptions.map((g) => (
              <option key={g} value={g}>
                {g}%
              </option>
            ))}
          </Select>
          <Select value={status} onChange={setStatus} className="w-full sm:min-w-[130px]">
            <option value="all">Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <div className="max-h-[560px] overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-muted/95 text-left text-[11px] uppercase tracking-wide text-muted-foreground backdrop-blur">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Material Name</th>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3">Purchase Price</th>
                <th className="px-4 py-3">Selling Price</th>
                <th className="px-4 py-3">GST</th>
                <th className="px-4 py-3">Last Updated</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No materials match the current filters.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-t border-border/70 transition hover:bg-primary/5"
                  >
                    <td className="px-4 py-3">
                      <MaterialThumb
                        imageUrl={row.imageUrl}
                        imageEmoji={row.imageEmoji}
                        category={row.category}
                        name={row.name}
                      />
                    </td>
                    <td className="px-4 py-3 font-medium">{row.name}</td>
                    <td className="px-4 py-3">{row.brand}</td>
                    <td className="px-4 py-3">{formatINR(row.purchasePrice)}</td>
                    <td className="px-4 py-3 font-semibold">
                      {formatINR(row.sellingPrice)}
                    </td>
                    <td className="px-4 py-3">{row.gstPercent}%</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(row.lastUpdated).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={row.status} />
                    </td>
                    <td className="px-4 py-3">
                      <MaterialRowActions
                        onView={() => onView(row)}
                        onEdit={() => onEdit(row)}
                        onDelete={() => onDelete(row)}
                      />
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Select({
  value,
  onChange,
  children,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary",
        className,
      )}
    >
      {children}
    </select>
  );
}
