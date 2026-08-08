"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  Boxes,
  ChevronDown,
  IndianRupee,
  Package,
  Plus,
  Search,
  Tags,
  TrendingUp,
  Warehouse,
} from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { MaterialDetailDrawer } from "@/components/modules/material-detail-drawer";
import { MaterialEditDialog } from "@/components/modules/material-edit-dialog";
import { MaterialDeleteDialog } from "@/components/modules/material-delete-dialog";
import { MaterialRowActions } from "@/components/modules/material-row-actions";
import { MaterialThumb } from "@/components/modules/material-image-upload";
import { PrintActions } from "@/components/print/print-actions";
import { formatINR } from "@/lib/mock-db/utils";
import {
  getMaterialDetail,
  getMaterialsModuleData,
} from "@/services/modules.service";
import {
  deleteMaterial,
  updateMaterial,
} from "@/lib/mock-api/materials";
import type { MaterialEditInput } from "@/lib/validations/material-edit";
import type { MaterialInventoryRow } from "@/types/dashboard";
import { cn } from "@/lib/helpers";

type ModuleData = ReturnType<typeof getMaterialsModuleData>;
type CategoryBlock = ModuleData["categories"][number];

type Props = {
  data: ModuleData;
  /** Prefix for portal links, e.g. `/super-admin` */
  basePath?: string;
};

export function MaterialsModule({ data, basePath = "" }: Props) {
  const home = basePath ? `${basePath}/dashboard` : "/dashboard";
  const materialsNew = basePath ? `${basePath}/materials/new` : "/materials/new";
  const [moduleData, setModuleData] = useState(data);
  const [openCategory, setOpenCategory] = useState<string>(
    data.categories[0]?.category ?? "Cement",
  );
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("all");
  const [gst, setGst] = useState("all");
  const [stockStatus, setStockStatus] = useState("all");
  const [viewId, setViewId] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<MaterialInventoryRow | null>(null);
  const [deleteRow, setDeleteRow] = useState<MaterialInventoryRow | null>(null);

  function refresh() {
    setModuleData(getMaterialsModuleData());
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
    if (stockStatus !== "all") {
      rows = rows.filter((r) => r.stockStatus === stockStatus);
    }
    return rows;
  }, [activeCategory, query, brand, gst, stockStatus]);

  const detail = viewId ? getMaterialDetail(viewId) : null;

  function toggleCategory(category: string) {
    setOpenCategory((prev) => (prev === category ? "" : category));
    setQuery("");
    setBrand("all");
    setGst("all");
    setStockStatus("all");
  }

  function handleSave(id: string, values: MaterialEditInput) {
    try {
      updateMaterial(id, values);
      refresh();
      setEditRow(null);
      toast.success("Material updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update material",
      );
    }
  }

  function handleDelete(id: string) {
    try {
      deleteMaterial(id);
      refresh();
      setDeleteRow(null);
      if (viewId === id) setViewId(null);
      if (openCategory && !getMaterialsModuleData().categories.some((c) => c.category === openCategory && c.count > 0)) {
        const next = getMaterialsModuleData().categories.find((c) => c.count > 0);
        if (next) setOpenCategory(next.category);
      }
      toast.success("Material deleted successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete material",
      );
    }
  }

  return (
    <div className="module-page">
      <ModuleHeader
        title="Materials Inventory"
        description="Category-wise stock, sold quantities, and margin tracking for cement, iron, and fertilizers."
        breadcrumbs={[
          { label: "Dashboard", href: home },
          { label: "Materials" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PrintActions
              document={{
                title: "Materials List",
                subtitle: "Inventory master from Materials module",
                summary: [
                  { label: "Total Materials", value: String(moduleData.cards.total) },
                  { label: "Active SKUs", value: String(moduleData.cards.active) },
                  { label: "Low / Out", value: String(moduleData.cards.low) },
                  {
                    label: "Stock Value",
                    value: formatINR(moduleData.cards.stockValue),
                  },
                ],
                sections: [
                  {
                    columns: [
                      { key: "name", header: "Material" },
                      { key: "brand", header: "Brand" },
                      { key: "category", header: "Category" },
                      { key: "purchase", header: "Purchase", align: "right" },
                      { key: "selling", header: "Selling", align: "right" },
                      { key: "stock", header: "Remaining", align: "right" },
                      { key: "status", header: "Status" },
                    ],
                    rows: moduleData.categories.flatMap((c) =>
                      c.items.map((i) => ({
                        name: i.name,
                        brand: i.brand,
                        category: i.category,
                        purchase: formatINR(i.purchasePrice),
                        selling: formatINR(i.sellingPrice),
                        stock: `${i.remainingStock} ${i.unit}`,
                        status: i.stockStatus,
                      })),
                    ),
                  },
                ],
              }}
            />
            <Link href={materialsNew}>
              <Button>
                <Plus className="h-4 w-4" />
                Add Material
              </Button>
            </Link>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Materials"
          value={String(moduleData.cards.total)}
          icon={Package}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Active SKUs"
          value={String(moduleData.cards.active)}
          icon={Boxes}
          tone="success"
          index={1}
        />
        <SummaryCard
          label="Low / Out of Stock"
          value={String(moduleData.cards.low)}
          icon={Warehouse}
          tone="danger"
          index={2}
        />
        <SummaryCard
          label="Remaining Stock Value"
          value={formatINR(moduleData.cards.stockValue)}
          icon={IndianRupee}
          tone="warning"
          index={3}
        />
      </div>

      <div className="space-y-3">
        {moduleData.categories.map((block) => (
          <CategoryAccordion
            key={block.category}
            block={block}
            open={openCategory === block.category}
            onToggle={() => toggleCategory(block.category)}
          >
            {openCategory === block.category ? (
              <CategoryPanel
                summary={block.summary}
                items={filteredItems}
                brands={brands}
                gstOptions={gstOptions}
                query={query}
                setQuery={setQuery}
                brand={brand}
                setBrand={setBrand}
                gst={gst}
                setGst={setGst}
                stockStatus={stockStatus}
                setStockStatus={setStockStatus}
                onView={(row) => setViewId(row.id)}
                onEdit={(row) => setEditRow(row)}
                onDelete={(row) => setDeleteRow(row)}
              />
            ) : null}
          </CategoryAccordion>
        ))}
      </div>

      <MaterialDetailDrawer
        open={!!viewId && !!detail}
        detail={detail}
        onClose={() => setViewId(null)}
      />

      <MaterialEditDialog
        open={!!editRow}
        material={editRow}
        onClose={() => setEditRow(null)}
        onSave={handleSave}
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
              Remaining {block.summary.remainingStock.toLocaleString("en-IN")} · Sold{" "}
              {block.summary.soldStock.toLocaleString("en-IN")} · Actual{" "}
              {block.summary.actualStock.toLocaleString("en-IN")}
            </div>
          </div>
        </div>
        <div className="hidden text-right text-xs text-muted-foreground sm:block">
          <div>Purchase value {formatINR(block.summary.purchaseValue)}</div>
          <div>Selling value {formatINR(block.summary.sellingValue)}</div>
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

function CategoryPanel({
  summary,
  items,
  brands,
  gstOptions,
  query,
  setQuery,
  brand,
  setBrand,
  gst,
  setGst,
  stockStatus,
  setStockStatus,
  onView,
  onEdit,
  onDelete,
}: {
  summary: CategoryBlock["summary"];
  items: MaterialInventoryRow[];
  brands: string[];
  gstOptions: number[];
  query: string;
  setQuery: (v: string) => void;
  brand: string;
  setBrand: (v: string) => void;
  gst: string;
  setGst: (v: string) => void;
  stockStatus: string;
  setStockStatus: (v: string) => void;
  onView: (row: MaterialInventoryRow) => void;
  onEdit: (row: MaterialInventoryRow) => void;
  onDelete: (row: MaterialInventoryRow) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7">
        <SummaryCard label="Total Products" value={String(summary.totalProducts)} icon={Package} tone="primary" index={0} />
        <SummaryCard label="Actual Stock" value={summary.actualStock.toLocaleString("en-IN")} icon={Warehouse} tone="neutral" index={1} />
        <SummaryCard label="Remaining Stock" value={summary.remainingStock.toLocaleString("en-IN")} icon={Boxes} tone="success" index={2} />
        <SummaryCard label="Sold Stock" value={summary.soldStock.toLocaleString("en-IN")} icon={TrendingUp} tone="warning" index={3} />
        <SummaryCard label="Purchase Value" value={formatINR(summary.purchaseValue)} icon={IndianRupee} tone="neutral" index={4} />
        <SummaryCard label="Selling Value" value={formatINR(summary.sellingValue)} icon={Tags} tone="primary" index={5} />
        <SummaryCard label="Total Profit" value={formatINR(summary.totalProfit)} icon={TrendingUp} tone="success" index={6} />
      </div>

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
          <Select value={stockStatus} onChange={setStockStatus} className="w-full sm:min-w-[140px]">
            <option value="all">Stock Status</option>
            <option value="Healthy">Healthy</option>
            <option value="Low">Low</option>
            <option value="Out">Out</option>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <div className="max-h-[520px] overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 z-10 bg-muted/95 text-left text-[11px] uppercase tracking-wide text-muted-foreground backdrop-blur">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Material Name</th>
                <th className="px-4 py-3">Sub Category</th>
                <th className="px-4 py-3">Brand</th>
                <th className="px-4 py-3">Purchase</th>
                <th className="px-4 py-3">Selling</th>
                <th className="px-4 py-3">Actual Stock</th>
                <th className="px-4 py-3">Sold Stock</th>
                <th className="px-4 py-3">Remaining</th>
                <th className="px-4 py-3">GST</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={12} className="px-4 py-12 text-center text-muted-foreground">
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
                    <td className="px-4 py-3">
                      <div className="font-medium">{row.name}</div>
                      <div className="text-xs text-muted-foreground">{row.unit}</div>
                    </td>
                    <td className="px-4 py-3">{row.subCategory ?? "—"}</td>
                    <td className="px-4 py-3">{row.brand}</td>
                    <td className="px-4 py-3">{formatINR(row.purchasePrice)}</td>
                    <td className="px-4 py-3">{formatINR(row.sellingPrice)}</td>
                    <td className="px-4 py-3">
                      {row.actualStock.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      {row.soldStock.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {row.remainingStock.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">{row.gstPercent}%</td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        value={
                          row.stockStatus === "Healthy" ? "Active" : row.stockStatus
                        }
                      />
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
