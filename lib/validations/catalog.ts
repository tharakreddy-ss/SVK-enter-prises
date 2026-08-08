import { z } from "zod";

export const categoryCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name is required")
    .max(80, "Name is too long"),
  description: z.string().trim().max(240).optional().or(z.literal("")),
});

export const subCategoryCreateSchema = z.object({
  categoryId: z.string().min(1, "Select a category"),
  name: z
    .string()
    .trim()
    .min(2, "Sub category name is required")
    .max(80, "Name is too long"),
  description: z.string().trim().max(240).optional().or(z.literal("")),
});

export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>;
export type SubCategoryCreateInput = z.infer<typeof subCategoryCreateSchema>;
