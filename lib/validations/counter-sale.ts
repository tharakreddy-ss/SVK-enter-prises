import { z } from "zod";

export const PAYMENT_MODES = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Cheque",
  "Credit",
] as const;

export const counterSaleLineSchema = z.object({
  materialId: z.string().min(1, "Material is required"),
  quantity: z.number().positive("Quantity must be greater than 0"),
  discount: z.number().min(0, "Discount cannot be negative").default(0),
});

export const counterSaleSchema = z
  .object({
    customerId: z.string().min(1, "Customer is required"),
    lines: z
      .array(counterSaleLineSchema)
      .min(1, "Add at least one material to the bill"),
    paymentMode: z.enum(PAYMENT_MODES),
    paidAmount: z.number().min(0, "Paid amount cannot be negative"),
    remarks: z.string().max(240).optional().or(z.literal("")),
  })
  .superRefine((val, ctx) => {
    const ids = val.lines.map((l) => l.materialId);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({
        code: "custom",
        path: ["lines"],
        message: "Each material can only appear once on the bill",
      });
    }
    if (val.paymentMode === "Credit" && val.paidAmount > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["paidAmount"],
        message: "Credit mode requires paid amount to be 0",
      });
    }
    for (const [i, line] of val.lines.entries()) {
      if (line.discount < 0) {
        ctx.addIssue({
          code: "custom",
          path: ["lines", i, "discount"],
          message: "Discount cannot be negative",
        });
      }
    }
  });

export type CounterSaleInput = z.infer<typeof counterSaleSchema>;
export type CounterSaleLineInput = z.infer<typeof counterSaleLineSchema>;
