import { z } from "zod";

export const STAFF_WORK_TYPES = [
  "Monthly",
  "Weekly",
  "Daily",
  "Hourly",
] as const;

export const STAFF_STATUSES = ["Active", "Inactive", "On Leave"] as const;

export const STAFF_ROLES = [
  "Store Manager",
  "Sales Executive",
  "Accountant",
  "Cashier",
  "Warehouse Helper",
  "Loading Helper",
  "Delivery Driver",
  "Billing Assistant",
  "Supervisor",
] as const;

export const STAFF_DEPARTMENTS = [
  "Operations",
  "Sales",
  "Accounts",
  "Warehouse",
  "Logistics",
  "Admin",
] as const;

export const createStaffSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z
    .string()
    .regex(/^\d{10}$/, "Enter a valid 10-digit phone number"),
  email: z.union([z.literal(""), z.string().email("Enter a valid email")]),
  role: z.enum(STAFF_ROLES),
  department: z.enum(STAFF_DEPARTMENTS),
  workType: z.enum(STAFF_WORK_TYPES),
  basicSalary: z.number().min(0, "Salary cannot be negative"),
  allowances: z.number().min(0).default(0),
  deductions: z.number().min(0).default(0),
  joinDate: z.string().optional().or(z.literal("")),
  status: z.enum(STAFF_STATUSES).default("Active"),
  bankAccount: z.string().optional().or(z.literal("")),
  pan: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  notes: z.string().max(240).optional().or(z.literal("")),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
