"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { PackagePlus, RotateCcw, X } from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MaterialImageUpload,
  type MaterialImageValue,
} from "@/components/modules/material-image-upload";
import {
  CATEGORY_BRANDS,
  GST_OPTIONS,
  MATERIAL_UNITS,
  materialCreateSchema,
  type MaterialCreateInput,
} from "@/lib/validations/material-create";
import {
  createMaterial,
  previewNextSku,
} from "@/lib/mock-api/materials";
import { cn } from "@/lib/helpers";

const defaults: MaterialCreateInput = {
  name: "",
  category: "Cement",
  brand: "UltraTech",
  unit: "Bag",
  purchasePrice: 0,
  sellingPrice: 0,
  gstPercent: 28,
  actualStock: 0,
  soldStock: 0,
  supplier: "",
  supplierPhone: "",
  supplierAddress: "",
  description: "",
  notes: "",
  imageUrl: "",
  imageName: "",
  imageSize: 0,
};

export function AddMaterialForm() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState<MaterialImageValue | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<MaterialCreateInput>({
    resolver: zodResolver(materialCreateSchema),
    defaultValues: defaults,
  });

  const category = watch("category");
  const actualStock = watch("actualStock") || 0;
  const soldStock = watch("soldStock") || 0;
  const remainingStock = Math.max(0, Number(actualStock) - Number(soldStock));
  const sku = useMemo(() => previewNextSku(category), [category]);
  const brands = CATEGORY_BRANDS[category];

  useEffect(() => {
    const list = CATEGORY_BRANDS[category];
    setValue("brand", list[0]);
    if (category === "Cement") setValue("gstPercent", 28);
    if (category === "Iron") setValue("gstPercent", 18);
    if (category === "Fertilizer") setValue("gstPercent", 5);
  }, [category, setValue]);

  function syncImage(next: MaterialImageValue | null) {
    setImage(next);
    setValue("imageUrl", next?.url ?? "");
    setValue("imageName", next?.name ?? "");
    setValue("imageSize", next?.size ?? 0);
  }

  function onReset() {
    reset(defaults);
    syncImage(null);
  }

  async function onSubmit(values: MaterialCreateInput) {
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 450));
      const created = createMaterial({
        ...values,
        imageUrl: image?.url ?? "",
        imageName: image?.name ?? "",
        imageSize: image?.size ?? 0,
      });
      toast.success(`${created.name} created successfully.`);
      router.push("/materials");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create material",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6">
      <ModuleHeader
        title="Add Material"
        description="Create a new inventory SKU for cement, iron, or fertilizers."
        breadcrumbs={[
          { label: "Materials", href: "/materials" },
          { label: "Add Material" },
        ]}
        actions={
          <Button variant="secondary" onClick={() => router.push("/materials")}>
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
        <div className="grid gap-5 xl:grid-cols-2">
          <Card title="Basic Information" className="order-1">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Material Name *" error={errors.name?.message} className="sm:col-span-2">
                <Input placeholder="e.g. UltraTech Cement" {...register("name")} />
              </Field>
              <Field label="Category *" error={errors.category?.message}>
                <select className={selectClass} {...register("category")}>
                  <option value="Cement">Cement</option>
                  <option value="Iron">Iron</option>
                  <option value="Fertilizer">Fertilizers</option>
                </select>
              </Field>
              <Field label="Brand *" error={errors.brand?.message}>
                <Controller
                  control={control}
                  name="brand"
                  render={({ field }) => (
                    <select className={selectClass} {...field}>
                      {brands.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  )}
                />
              </Field>
              <Field label="SKU (Auto Generated)">
                <Input value={sku} readOnly className="bg-muted/50 font-mono text-xs" />
              </Field>
              <Field label="Unit *" error={errors.unit?.message}>
                <select className={selectClass} {...register("unit")}>
                  {MATERIAL_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Card>

          <Card title="Material Image" className="order-2">
            <MaterialImageUpload value={image} onChange={syncImage} />
          </Card>

          <Card title="Price Information" className="order-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Purchase Price *" error={errors.purchasePrice?.message}>
                <Input
                  type="number"
                  step="0.01"
                  {...register("purchasePrice", { valueAsNumber: true })}
                />
              </Field>
              <Field label="Selling Price *" error={errors.sellingPrice?.message}>
                <Input
                  type="number"
                  step="0.01"
                  {...register("sellingPrice", { valueAsNumber: true })}
                />
              </Field>
              <Field label="GST %" error={errors.gstPercent?.message} className="sm:col-span-2">
                <select
                  className={selectClass}
                  {...register("gstPercent", { valueAsNumber: true })}
                >
                  {GST_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}%
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </Card>

          <Card title="Stock Information" className="order-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Actual Stock *" error={errors.actualStock?.message}>
                <Input
                  type="number"
                  step="1"
                  {...register("actualStock", { valueAsNumber: true })}
                />
              </Field>
              <Field label="Sold Stock *" error={errors.soldStock?.message}>
                <Input
                  type="number"
                  step="1"
                  {...register("soldStock", { valueAsNumber: true })}
                />
              </Field>
              <Field label="Remaining Stock *">
                <Input
                  value={remainingStock}
                  readOnly
                  className="bg-muted/50 font-semibold"
                />
              </Field>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Remaining Stock = Actual Stock − Sold Stock
            </p>
          </Card>

          <Card title="Supplier Information" className="order-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Supplier Name" error={errors.supplier?.message} className="sm:col-span-2">
                <Input placeholder="Supplier / distributor name" {...register("supplier")} />
              </Field>
              <Field label="Supplier Phone" error={errors.supplierPhone?.message}>
                <Input placeholder="10-digit mobile" {...register("supplierPhone")} />
              </Field>
              <Field label="Supplier Address" error={errors.supplierAddress?.message} className="sm:col-span-2">
                <Input placeholder="City / depot address" {...register("supplierAddress")} />
              </Field>
            </div>
          </Card>

          <Card title="Description" className="order-6">
            <div className="space-y-4">
              <Field label="Material Description" error={errors.description?.message}>
                <textarea
                  rows={3}
                  className={selectClass}
                  placeholder="Short product description"
                  {...register("description")}
                />
              </Field>
              <Field label="Notes" error={errors.notes?.message}>
                <textarea
                  rows={3}
                  className={selectClass}
                  placeholder="Internal notes"
                  {...register("notes")}
                />
              </Field>
            </div>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)]">
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.push("/materials")}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="button" variant="outline" onClick={onReset} disabled={saving}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Button type="submit" disabled={saving}>
            <PackagePlus className="h-4 w-4" />
            {saving ? "Creating…" : "Create Material"}
          </Button>
        </div>
      </motion.form>
    </div>
  );
}

const selectClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-border dark:bg-card";

function Card({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-soft)]",
        className,
      )}
    >
      <h2 className="mb-4 text-sm font-semibold tracking-tight">{title}</h2>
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
