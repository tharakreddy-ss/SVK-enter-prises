import { z } from "zod";

export const priceUpdateSchema = z.object({
  purchasePrice: z.number().min(0, "Purchase price cannot be negative"),
  sellingPrice: z.number().min(0, "Selling price cannot be negative"),
  gstPercent: z.number().min(0).max(28),
  status: z.enum(["Active", "Inactive"]),
});

export type PriceUpdateInput = z.infer<typeof priceUpdateSchema>;
