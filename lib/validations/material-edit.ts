import { z } from "zod";

export const materialEditSchema = z.object({
  name: z.string().min(1, "Material name is required").max(120),
  brand: z.string().min(1, "Brand is required").max(80),
  purchasePrice: z.number().min(0, "Purchase price cannot be negative"),
  sellingPrice: z.number().min(0, "Selling price cannot be negative"),
  gstPercent: z.number().min(0).max(100),
  remainingStock: z.number().min(0, "Stock cannot be negative"),
  status: z.enum(["Active", "Inactive"]),
  supplier: z.string().min(1, "Supplier is required").max(120),
  description: z.string().max(500).optional(),
  imageUrl: z.string().optional(),
  imageName: z.string().optional(),
  imageSize: z.number().optional(),
});

export type MaterialEditInput = z.infer<typeof materialEditSchema>;
