import { z } from "zod";

export const CATEGORY_BRANDS = {
  Cement: ["UltraTech", "ACC", "Birla", "JSW", "Ramco", "Dalmia"],
  Iron: ["TATA", "JSW Steel", "SAIL", "Vizag Steel", "Jindal"],
  Fertilizer: ["Coromandel", "IFFCO", "Nagarjuna", "NFL", "Yara"],
} as const;

export const MATERIAL_UNITS = ["Bag", "Kg", "Ton", "Piece"] as const;
export const GST_OPTIONS = [0, 5, 12, 18, 28] as const;

export const materialCreateSchema = z
  .object({
    name: z.string().min(1, "Material name is required").max(120),
    category: z.enum(["Cement", "Iron", "Fertilizer"]),
    brand: z.string().min(1, "Brand is required"),
    unit: z.enum(MATERIAL_UNITS),
    purchasePrice: z.number().min(0, "Purchase price cannot be negative"),
    sellingPrice: z.number().min(0, "Selling price cannot be negative"),
    gstPercent: z.number().min(0).max(28),
    actualStock: z.number().min(0, "Actual stock cannot be negative"),
    soldStock: z.number().min(0, "Sold stock cannot be negative"),
    supplier: z.string().max(120).optional().or(z.literal("")),
    supplierPhone: z.string().max(20).optional().or(z.literal("")),
    supplierAddress: z.string().max(240).optional().or(z.literal("")),
    description: z.string().max(500).optional().or(z.literal("")),
    notes: z.string().max(500).optional().or(z.literal("")),
    imageUrl: z.string().optional().or(z.literal("")),
    imageName: z.string().optional().or(z.literal("")),
    imageSize: z.number().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.soldStock > val.actualStock) {
      ctx.addIssue({
        code: "custom",
        path: ["soldStock"],
        message: "Sold stock cannot exceed actual stock",
      });
    }
    const brands = CATEGORY_BRANDS[val.category] as readonly string[];
    if (!brands.includes(val.brand)) {
      ctx.addIssue({
        code: "custom",
        path: ["brand"],
        message: "Select a brand for the chosen category",
      });
    }
  });

export type MaterialCreateInput = z.infer<typeof materialCreateSchema>;
