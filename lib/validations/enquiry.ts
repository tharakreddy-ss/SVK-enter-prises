import { z } from "zod";

export const enquiryLineSchema = z.object({
  materialId: z.string().min(1),
  quantity: z.coerce.number().positive().max(100_000),
});

export const enquirySubmitSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  phone: z
    .string()
    .trim()
    .min(10, "Enter a valid phone")
    .max(15)
    .regex(/^[\d+\s-]{10,15}$/, "Enter a valid phone"),
  email: z
    .string()
    .trim()
    .transform((v) => v || undefined)
    .pipe(z.string().email("Enter a valid email").optional()),
  village: z
    .string()
    .trim()
    .transform((v) => v || undefined)
    .pipe(z.string().max(80).optional()),
  message: z.string().trim().min(5, "Tell us what you need").max(2000),
  source: z.enum(["contact", "quote", "product"]).default("contact"),
  lines: z.array(enquiryLineSchema).max(20).default([]),
});

export type EnquirySubmitInput = z.infer<typeof enquirySubmitSchema>;
