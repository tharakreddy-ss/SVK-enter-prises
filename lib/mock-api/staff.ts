import { mockDb } from "@/lib/mock-db";
import type { StaffMember, StaffStatus, StaffWorkType } from "@/types/dashboard";
import {
  createStaffSchema,
  type CreateStaffInput,
} from "@/lib/validations/staff";

const AVATAR_COLORS = [
  "#0F766E",
  "#0369A1",
  "#7C3AED",
  "#DB2777",
  "#EA580C",
  "#0D9488",
  "#CA8A04",
  "#64748B",
];

export function staffNetPay(s: Pick<StaffMember, "basicSalary" | "allowances" | "deductions">) {
  return Math.max(0, s.basicSalary + s.allowances - s.deductions);
}

export function workTypeLabel(workType: StaffWorkType) {
  switch (workType) {
    case "Monthly":
      return "per month";
    case "Weekly":
      return "per week";
    case "Daily":
      return "per day";
    case "Hourly":
      return "per hour";
    default:
      return "";
  }
}

export function getStaffList() {
  return [...mockDb.staff].sort((a, b) => a.name.localeCompare(b.name));
}

export function getStaffById(id: string) {
  return mockDb.staff.find((s) => s.id === id) ?? null;
}

export function createStaff(raw: CreateStaffInput): StaffMember {
  const data = createStaffSchema.parse(raw);
  const phone = data.phone.replace(/\s+/g, "");
  if (mockDb.staff.some((s) => s.phone === phone)) {
    throw new Error("A staff member with this phone already exists");
  }

  const member: StaffMember = {
    id: `st-${Date.now().toString(36)}`,
    name: data.name.trim(),
    phone,
    email: data.email.trim().toLowerCase(),
    role: data.role.trim(),
    department: data.department.trim(),
    workType: data.workType,
    basicSalary: data.basicSalary,
    allowances: data.allowances,
    deductions: data.deductions,
    joinDate: data.joinDate || new Date().toISOString().slice(0, 10),
    lastPaidDate: "",
    status: data.status,
    avatarColor: AVATAR_COLORS[mockDb.staff.length % AVATAR_COLORS.length],
    bankAccount: data.bankAccount?.trim() || undefined,
    pan: data.pan?.trim() || undefined,
    address: data.address?.trim() || undefined,
    notes: data.notes?.trim() || undefined,
  };

  mockDb.staff = [member, ...mockDb.staff];
  return member;
}

export function updateStaffStatus(id: string, status: StaffStatus): StaffMember {
  const existing = mockDb.staff.find((s) => s.id === id);
  if (!existing) throw new Error("Staff member not found");
  mockDb.staff = mockDb.staff.map((s) =>
    s.id === id ? { ...s, status } : s,
  );
  return mockDb.staff.find((s) => s.id === id)!;
}

export function recordStaffPayment(id: string, paidOn = new Date()): StaffMember {
  const existing = mockDb.staff.find((s) => s.id === id);
  if (!existing) throw new Error("Staff member not found");
  const date = paidOn.toISOString().slice(0, 10);
  mockDb.staff = mockDb.staff.map((s) =>
    s.id === id ? { ...s, lastPaidDate: date } : s,
  );
  return mockDb.staff.find((s) => s.id === id)!;
}
