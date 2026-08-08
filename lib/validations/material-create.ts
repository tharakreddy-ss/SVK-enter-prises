import { z } from "zod";

export const CATEGORY_BRANDS: Record<string, readonly string[]> = {
  Cement: ["UltraTech", "ACC", "Birla", "JSW", "Ramco", "Dalmia"],
  Iron: ["TATA", "JSW Steel", "SAIL", "Vizag Steel", "Jindal"],
  Fertilizer: ["Coromandel", "IFFCO", "Nagarjuna", "NFL", "Yara"],
};

export const MATERIAL_UNITS = ["Bag", "Kg", "Ton", "Piece"] as const;
export const GST_OPTIONS = [0, 5, 12, 18, 28] as const;

export const materialCreateSchema = z.object({
  name: z.string().min(1, "Material name is required").max(120),
  categoryId: z.string().min(1, "Category is required"),
  subCategoryId: z.string().min(1, "Sub category is required"),
  brand: z.string().min(1, "Brand is required").max(80),
  unit: z.enum(MATERIAL_UNITS),
  purchasePrice: z.number().min(0, "Purchase price cannot be negative"),
  sellingPrice: z.number().min(0, "Selling price cannot be negative"),
  gstPercent: z
    .number()
    .min(0, "GST cannot be negative")
    .max(100, "GST cannot exceed 100%"),
  actualStock: z.number().min(0, "Stock cannot be negative"),
  lowStockThreshold: z
    .number()
    .min(0, "Low stock threshold cannot be negative"),
  supplier: z.string().max(120).optional().or(z.literal("")),
  supplierPhone: z.string().max(20).optional().or(z.literal("")),
  supplierAddress: z.string().max(240).optional().or(z.literal("")),
  description: z.string().max(500).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
  imageUrl: z.string().optional().or(z.literal("")),
  imageName: z.string().optional().or(z.literal("")),
  imageSize: z.number().optional(),
});

export type MaterialCreateInput = z.infer<typeof materialCreateSchema>;
