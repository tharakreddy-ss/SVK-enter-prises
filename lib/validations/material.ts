import { z } from "zod";
import { MATERIAL_UNITS } from "@/lib/constants";

export const materialSchema = z.object({
  sku: z.string().min(1, "SKU is required").max(50),
  name: z.string().min(1, "Name is required").max(120),
  unit: z.enum(MATERIAL_UNITS),
  quantityOnHand: z.coerce.number().min(0, "Quantity cannot be negative"),
  costPrice: z.coerce.number().min(0, "Cost cannot be negative"),
  sellPrice: z.coerce.number().min(0, "Sell price cannot be negative"),
  isActive: z.coerce.boolean().optional().default(true),
});

export type MaterialInput = z.infer<typeof materialSchema>;
