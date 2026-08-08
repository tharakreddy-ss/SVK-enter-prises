import { z } from "zod";

/** Modes used when collecting outstanding (Credit is not a collection mode) */
export const COLLECTION_PAYMENT_MODES = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Cheque",
] as const;

export const customerPaymentSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  amount: z.number().positive("Payment amount must be greater than 0"),
  paymentMode: z.enum(COLLECTION_PAYMENT_MODES),
  remarks: z.string().max(240).optional().or(z.literal("")),
  date: z.string().optional(),
});

export type CustomerPaymentInput = z.infer<typeof customerPaymentSchema>;
