"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MaterialImageUpload,
  type MaterialImageValue,
} from "@/components/modules/material-image-upload";
import {
  materialEditSchema,
  type MaterialEditInput,
} from "@/lib/validations/material-edit";
import type { MaterialInventoryRow } from "@/types/dashboard";

type Props = {
  open: boolean;
  material: MaterialInventoryRow | null;
  onClose: () => void;
  onSave: (id: string, data: MaterialEditInput) => void;
};

export function MaterialEditDialog({ open, material, onClose, onSave }: Props) {
  const [image, setImage] = useState<MaterialImageValue | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MaterialEditInput>({
    resolver: zodResolver(materialEditSchema),
    defaultValues: {
      name: "",
      brand: "",
      purchasePrice: 0,
      sellingPrice: 0,
      gstPercent: 0,
      remainingStock: 0,
      status: "Active",
      supplier: "",
      description: "",
      imageUrl: "",
      imageName: "",
      imageSize: 0,
    },
  });

  useEffect(() => {
    if (material && open) {
      reset({
        name: material.name,
        brand: material.brand,
        purchasePrice: material.purchasePrice,
        sellingPrice: material.sellingPrice,
        gstPercent: material.gstPercent,
        remainingStock: material.remainingStock,
        status: material.status,
        supplier: material.supplier,
        description: material.description ?? "",
        imageUrl: material.imageUrl ?? "",
        imageName: material.imageName ?? "",
        imageSize: material.imageSize ?? 0,
      });
      setImage(
        material.imageUrl
          ? {
              url: material.imageUrl,
              name: material.imageName || "material-image",
              size: material.imageSize || 0,
            }
          : null,
      );
    }
  }, [material, open, reset]);

  function syncImage(next: MaterialImageValue | null) {
    setImage(next);
    setValue("imageUrl", next?.url ?? "");
    setValue("imageName", next?.name ?? "");
    setValue("imageSize", next?.size ?? 0);
  }

  function submit(values: MaterialEditInput) {
    if (!material) return;
    onSave(material.id, {
      ...values,
      imageUrl: image?.url ?? "",
      imageName: image?.name ?? "",
      imageSize: image?.size ?? 0,
    });
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Material</DialogTitle>
          <DialogDescription>
            Update pricing, stock, image, and supplier details. Dependent values
            recalculate automatically.
          </DialogDescription>
        </DialogHeader>

        <motion.form
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          onSubmit={handleSubmit(submit)}
          className="space-y-4"
        >
          <div>
            <Label className="mb-1.5">Material Image</Label>
            <MaterialImageUpload value={image} onChange={syncImage} compact />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Material Name" error={errors.name?.message}>
              <Input {...register("name")} />
            </Field>
            <Field label="Brand" error={errors.brand?.message}>
              <Input {...register("brand")} />
            </Field>
            <Field label="Purchase Price" error={errors.purchasePrice?.message}>
              <Input
                type="number"
                step="0.01"
                {...register("purchasePrice", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Selling Price" error={errors.sellingPrice?.message}>
              <Input
                type="number"
                step="0.01"
                {...register("sellingPrice", { valueAsNumber: true })}
              />
            </Field>
            <Field label="GST (%)" error={errors.gstPercent?.message}>
              <Input
                type="number"
                step="0.01"
                {...register("gstPercent", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Remaining Stock" error={errors.remainingStock?.message}>
              <Input
                type="number"
                step="1"
                {...register("remainingStock", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Status" error={errors.status?.message}>
              <select
                {...register("status")}
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-border dark:bg-card"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </Field>
            <Field label="Supplier" error={errors.supplier?.message}>
              <Input {...register("supplier")} />
            </Field>
          </div>

          <Field label="Description" error={errors.description?.message}>
            <textarea
              {...register("description")}
              rows={3}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-border dark:bg-card"
              placeholder="Optional notes about this material"
            />
          </Field>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save Changes"}
            </Button>
          </DialogFooter>
        </motion.form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-1.5">{label}</Label>
      {children}
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
    </div>
  );
}
