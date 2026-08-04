"use client";

import { useEffect } from "react";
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
  priceUpdateSchema,
  type PriceUpdateInput,
} from "@/lib/validations/price-update";
import type { MaterialInventoryRow } from "@/types/dashboard";
import { GST_OPTIONS } from "@/lib/validations/material-create";

type Props = {
  open: boolean;
  material: MaterialInventoryRow | null;
  onClose: () => void;
  onSave: (id: string, data: PriceUpdateInput) => void;
};

export function PriceUpdateDialog({ open, material, onClose, onSave }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PriceUpdateInput>({
    resolver: zodResolver(priceUpdateSchema),
    defaultValues: {
      purchasePrice: 0,
      sellingPrice: 0,
      gstPercent: 0,
      status: "Active",
    },
  });

  useEffect(() => {
    if (material && open) {
      reset({
        purchasePrice: material.purchasePrice,
        sellingPrice: material.sellingPrice,
        gstPercent: material.gstPercent,
        status: material.status,
      });
    }
  }, [material, open, reset]);

  function submit(values: PriceUpdateInput) {
    if (!material) return;
    onSave(material.id, values);
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Update Material Price</DialogTitle>
          <DialogDescription>
            {material
              ? `Update pricing for ${material.name}. Changes sync to Materials, Dashboard, Reports, and the customer mobile API.`
              : "Update pricing"}
          </DialogDescription>
        </DialogHeader>

        <motion.form
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit(submit)}
          className="space-y-4"
        >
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
          <Field label="GST" error={errors.gstPercent?.message}>
            <select
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-border dark:bg-card"
              {...register("gstPercent", { valueAsNumber: true })}
            >
              {GST_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}%
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status" error={errors.status?.message}>
            <select
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 dark:border-border dark:bg-card"
              {...register("status")}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </Field>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating…" : "Update Price"}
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
