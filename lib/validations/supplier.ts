import { z } from "zod";

export const supplierCreateSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a valid 10-digit phone number"),
  email: z.union([z.literal(""), z.string().trim().email("Valid email required")]),
  gst: z.string().trim().max(20).optional().or(z.literal("")),
  address: z.string().trim().min(3, "Address is required").max(240),
  contactPerson: z.string().trim().min(2, "Contact person required").max(80),
  status: z.enum(["Active", "Inactive"]).default("Active"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export type SupplierCreateInput = z.infer<typeof supplierCreateSchema>;

export const supplierOrderSchema = z.object({
  supplierId: z.string().min(1, "Select a supplier"),
  materialId: z.string().min(1, "Select a material"),
  quantity: z.coerce.number().positive("Quantity must be greater than 0"),
  unitPrice: z.coerce.number().positive("Price must be greater than 0"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  markReceived: z.boolean().optional(),
});

export type SupplierOrderInput = z.infer<typeof supplierOrderSchema>;
