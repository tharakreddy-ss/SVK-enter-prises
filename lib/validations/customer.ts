import { z } from "zod";

export const CUSTOMER_STATUSES = ["Active", "Inactive", "Credit Hold"] as const;

export const customerCreateSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a valid 10-digit phone number"),
  village: z.string().trim().min(1, "Village is required"),
  gst: z.string().trim().optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
  email: z.union([z.literal(""), z.string().email("Enter a valid email")]),
  creditLimit: z.number().min(0, "Credit limit cannot be negative"),
  status: z.enum(CUSTOMER_STATUSES).default("Active"),
});

export const customerUpdateSchema = customerCreateSchema.partial().extend({
  name: z.string().trim().min(2, "Name is required").optional(),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a valid 10-digit phone number")
    .optional(),
});

export type CustomerCreateInput = z.infer<typeof customerCreateSchema>;
export type CustomerUpdateInput = z.infer<typeof customerUpdateSchema>;
