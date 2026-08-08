"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  AlertTriangle,
  ChevronRight,
  ImageIcon,
  IndianRupee,
  PackagePlus,
  RotateCcw,
  Warehouse,
  X,
} from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MaterialImageUpload,
  type MaterialImageValue,
} from "@/components/modules/material-image-upload";
import {
  MATERIAL_UNITS,
  materialCreateSchema,
  type MaterialCreateInput,
} from "@/lib/validations/material-create";
import { createMaterial } from "@/lib/mock-api/materials";
import { listCategories, listSubCategories } from "@/lib/mock-api/catalog";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";

type Props = {
  /** Prefix for portal links, e.g. `/super-admin` */
  basePath?: string;
};

export function AddMaterialForm({ basePath = "" }: Props) {
  const router = useRouter();
  const materialsHome = basePath ? `${basePath}/materials` : "/materials";
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState<MaterialImageValue | null>(null);
  const [categories] = useState(() =>
    listCategories().filter((c) => c.isActive),
  );

  const defaultCategoryId = categories[0]?.id ?? "";
  const initialSubs = defaultCategoryId
    ? listSubCategories(defaultCategoryId).filter((s) => s.isActive)
    : [];

  const defaults: MaterialCreateInput = {
    name: "",
    categoryId: defaultCategoryId,
    subCategoryId: initialSubs[0]?.id ?? "",
    brand: "",
    unit: "Bag",
    purchasePrice: 0,
    sellingPrice: 0,
    gstPercent: 0,
    actualStock: 0,
    lowStockThreshold: 0,
    supplier: "",
    supplierPhone: "",
    supplierAddress: "",
    description: "",
    notes: "",
    imageUrl: "",
    imageName: "",
    imageSize: 0,
  };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<MaterialCreateInput>({
    resolver: zodResolver(materialCreateSchema),
    defaultValues: defaults,
  });

  const categoryId = watch("categoryId");
  const subCategoryId = watch("subCategoryId");
  const name = watch("name");
  const brand = watch("brand");
  const unit = watch("unit");
  const purchasePrice = Number(watch("purchasePrice") || 0);
  const sellingPrice = Number(watch("sellingPrice") || 0);
  const gstPercent = Number(watch("gstPercent") || 0);
  const actualStock = Number(watch("actualStock") || 0);
  const lowStockThreshold = Number(watch("lowStockThreshold") || 0);

  const selectedCategory = categories.find((c) => c.id === categoryId) ?? null;
  const subCategories = useMemo(
    () =>
      categoryId
        ? listSubCategories(categoryId).filter((s) => s.isActive)
        : [],
    [categoryId],
  );
  const selectedSubCategory =
    subCategories.find((s) => s.id === subCategoryId) ?? null;

  const stockStatus =
    actualStock <= 0
      ? "Out"
      : actualStock <= lowStockThreshold
        ? "Low"
        : "Healthy";

  useEffect(() => {
    if (!categoryId) {
      setValue("subCategoryId", "");
      return;
    }
    const mapped = listSubCategories(categoryId).filter((s) => s.isActive);
    const stillValid = mapped.some((s) => s.id === subCategoryId);
    if (!stillValid) {
      setValue("subCategoryId", mapped[0]?.id ?? "");
    }
  }, [categoryId, subCategoryId, setValue]);

  function syncImage(next: MaterialImageValue | null) {
    setImage(next);
    setValue("imageUrl", next?.url ?? "");
    setValue("imageName", next?.name ?? "");
    setValue("imageSize", next?.size ?? 0);
  }

  function onReset() {
    const firstCategory = categories[0]?.id ?? "";
    const firstSub = firstCategory
      ? listSubCategories(firstCategory).filter((s) => s.isActive)[0]?.id ?? ""
      : "";
    reset({
      ...defaults,
      categoryId: firstCategory,
      subCategoryId: firstSub,
    });
    syncImage(null);
  }

  async function onSubmit(values: MaterialCreateInput) {
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 350));
      const created = createMaterial({
        ...values,
        imageUrl: image?.url ?? "",
        imageName: image?.name ?? "",
        imageSize: image?.size ?? 0,
      });
      toast.success(`${created.name} created successfully.`);
      router.push(materialsHome);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create material",
      );
    } finally {
      setSaving(false);
    }
  }

  if (categories.length === 0) {
    return (
      <div className="module-page">
        <ModuleHeader
          title="Add Material"
          description="Create a new inventory item."
          breadcrumbs={[
            { label: "Materials", href: materialsHome },
            { label: "Add Material" },
          ]}
        />
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          Create at least one category and sub category before adding materials.
        </div>
      </div>
    );
  }

  return (
    <div className="module-page">
      <ModuleHeader
        title="Add Material"
        description="Map category → sub category, then fill pricing and stock details."
        breadcrumbs={[
          { label: "Materials", href: materialsHome },
          { label: "Add Material" },
        ]}
        actions={
          <Button variant="secondary" onClick={() => router.push(materialsHome)}>
            <X className="h-4 w-4" />
            Cancel
          </Button>
        }
      />

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <Section
              title="Classification"
              hint="Category drives the available sub categories."
            >
              <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs">
                <MapChip
                  label="Category"
                  value={selectedCategory?.name ?? "Select"}
                  active={!!selectedCategory}
                />
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                <MapChip
                  label="Sub category"
                  value={selectedSubCategory?.name ?? "Select"}
                  active={!!selectedSubCategory}
                />
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                <MapChip
                  label="Material"
                  value={name.trim() || "Untitled"}
                  active={!!name.trim()}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Category *" error={errors.categoryId?.message}>
                  <select className={fieldClass} {...register("categoryId")}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Sub Category *"
                  error={errors.subCategoryId?.message}
                >
                  <select
                    className={fieldClass}
                    {...register("subCategoryId")}
                    disabled={subCategories.length === 0}
                  >
                    {subCategories.length === 0 ? (
                      <option value="">No sub categories mapped</option>
                    ) : (
                      subCategories.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))
                    )}
                  </select>
                </Field>
                <Field
                  label="Material Name *"
                  error={errors.name?.message}
                  className="sm:col-span-2"
                >
                  <Input
                    placeholder="e.g. UltraTech Cement 53 Grade"
                    {...register("name")}
                  />
                </Field>
                <Field label="Brand *" error={errors.brand?.message}>
                  <Input placeholder="Brand name" {...register("brand")} />
                </Field>
                <Field label="Unit *" error={errors.unit?.message}>
                  <select className={fieldClass} {...register("unit")}>
                    {MATERIAL_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </Section>

            <Section title="Pricing" hint="Enter GST as a percentage value.">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field
                  label="Purchase Price *"
                  error={errors.purchasePrice?.message}
                >
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    {...register("purchasePrice", { valueAsNumber: true })}
                  />
                </Field>
                <Field
                  label="Selling Price *"
                  error={errors.sellingPrice?.message}
                >
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    {...register("sellingPrice", { valueAsNumber: true })}
                  />
                </Field>
                <Field label="GST % *" error={errors.gstPercent?.message}>
                  <Input
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g. 18"
                    {...register("gstPercent", {
                      setValueAs: (v) => {
                        if (v === "" || v == null) return NaN;
                        const n = Number(v);
                        return Number.isFinite(n) ? n : NaN;
                      },
                    })}
                  />
                </Field>
              </div>
            </Section>

            <Section
              title="Stock"
              hint="Low stock threshold marks inventory as Low when stock falls to this level."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Opening Stock *"
                  error={errors.actualStock?.message}
                >
                  <Input
                    type="number"
                    step="1"
                    min="0"
                    placeholder="0"
                    {...register("actualStock", { valueAsNumber: true })}
                  />
                </Field>
                <Field
                  label="Low Stock Threshold *"
                  error={errors.lowStockThreshold?.message}
                >
                  <Input
                    type="number"
                    step="1"
                    min="0"
                    placeholder="e.g. 50"
                    {...register("lowStockThreshold", { valueAsNumber: true })}
                  />
                </Field>
              </div>
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Status preview:{" "}
                  <strong>{stockStatus}</strong>
                  {stockStatus === "Low"
                    ? " — stock is at or below the low stock threshold."
                    : stockStatus === "Out"
                      ? " — no stock on hand."
                      : " — stock is above the low stock threshold."}
                </span>
              </div>
            </Section>

            <Section title="Supplier">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Supplier Name"
                  error={errors.supplier?.message}
                  className="sm:col-span-2"
                >
                  <Input
                    placeholder="Supplier / distributor name"
                    {...register("supplier")}
                  />
                </Field>
                <Field
                  label="Supplier Phone"
                  error={errors.supplierPhone?.message}
                >
                  <Input
                    placeholder="10-digit mobile"
                    {...register("supplierPhone")}
                  />
                </Field>
                <Field
                  label="Supplier Address"
                  error={errors.supplierAddress?.message}
                  className="sm:col-span-2"
                >
                  <Input
                    placeholder="City / depot address"
                    {...register("supplierAddress")}
                  />
                </Field>
              </div>
            </Section>

            <Section title="Notes">
              <div className="grid gap-4">
                <Field
                  label="Material Description"
                  error={errors.description?.message}
                >
                  <textarea
                    rows={3}
                    className={fieldClass}
                    placeholder="Short product description"
                    {...register("description")}
                  />
                </Field>
                <Field label="Internal Notes" error={errors.notes?.message}>
                  <textarea
                    rows={3}
                    className={fieldClass}
                    placeholder="Internal notes"
                    {...register("notes")}
                  />
                </Field>
              </div>
            </Section>
          </div>

          <aside className="space-y-5 xl:sticky xl:top-4 xl:self-start">
            <Section title="Material Image" hint="Optional product photo.">
              <MaterialImageUpload value={image} onChange={syncImage} />
            </Section>

            <div className="overflow-hidden card-3d card-3d-static">
              <div className="border-b border-border bg-muted/40 px-4 py-3">
                <div className="text-sm font-semibold">Live preview</div>
                <div className="text-xs text-muted-foreground">
                  How this material will appear in the catalog
                </div>
              </div>
              <div className="space-y-4 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/40">
                    {image?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image.url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">
                      {name.trim() || "Material name"}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {brand.trim() || "Brand"} · {unit}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-md bg-teal-50 px-2 py-0.5 font-medium text-teal-800">
                        {selectedCategory?.name ?? "Category"}
                      </span>
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 font-medium text-sky-800">
                        {selectedSubCategory?.name ?? "Sub category"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <PreviewStat
                    icon={IndianRupee}
                    label="Purchase"
                    value={formatINR(purchasePrice)}
                  />
                  <PreviewStat
                    icon={IndianRupee}
                    label="Selling"
                    value={formatINR(sellingPrice)}
                  />
                  <PreviewStat
                    icon={Warehouse}
                    label="Stock"
                    value={`${actualStock.toLocaleString("en-IN")} ${unit}`}
                  />
                  <PreviewStat
                    icon={AlertTriangle}
                    label="Low stock at"
                    value={`${lowStockThreshold.toLocaleString("en-IN")} ${unit}`}
                  />
                </div>

                <div className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                  GST {gstPercent}% · Status{" "}
                  <span className="font-semibold text-foreground">
                    {stockStatus}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 card-3d card-3d-static p-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.push(materialsHome)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            disabled={saving}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Button
            type="submit"
            disabled={saving || subCategories.length === 0}
          >
            <PackagePlus className="h-4 w-4" />
            {saving ? "Creating…" : "Create Material"}
          </Button>
        </div>
      </motion.form>
    </div>
  );
}

const fieldClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-border dark:bg-card";

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-3d card-3d-static p-5"
    >
      <div className="mb-4">
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        {hint ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
        ) : null}
      </div>
      {children}
    </motion.section>
  );
}

function Field({
  label,
  error,
  children,
  className,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(className)}>
      <Label className="mb-1.5">{label}</Label>
      {children}
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
    </div>
  );
}

function MapChip({
  label,
  value,
  active,
}: {
  label: string;
  value: string;
  active: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-[160px] flex-col rounded-lg px-2.5 py-1",
        active ? "bg-primary/10 text-primary" : "bg-background text-muted-foreground",
      )}
    >
      <span className="text-[10px] uppercase tracking-wide opacity-70">
        {label}
      </span>
      <span className="truncate text-xs font-semibold">{value}</span>
    </span>
  );
}

function PreviewStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-background px-3 py-2">
      <div className="mb-1 flex items-center gap-1 text-[10px] uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <div className="truncate text-xs font-semibold">{value}</div>
    </div>
  );
}
