import { mockDb } from "@/lib/mock-db";
import type { Customer } from "@/types/dashboard";
import {
  customerCreateSchema,
  customerUpdateSchema,
  type CustomerCreateInput,
  type CustomerUpdateInput,
} from "@/lib/validations/customer";
import { getCustomersModuleData } from "@/services/modules.service";

function digitsPhone(phone: string) {
  return phone.replace(/\D/g, "").slice(0, 10);
}

export function createCustomer(raw: CustomerCreateInput): Customer {
  const data = customerCreateSchema.parse({
    ...raw,
    phone: digitsPhone(raw.phone),
  });

  const exists = mockDb.customers.some((c) => c.phone === data.phone);
  if (exists) throw new Error("A customer with this phone already exists");

  const customer: Customer = {
    id: `c-${Date.now().toString(36)}`,
    name: data.name.trim(),
    phone: data.phone,
    village: data.village.trim(),
    gst: data.gst?.trim() || "",
    totalPurchased: 0,
    paidAmount: 0,
    pendingAmount: 0,
    lastPaymentDate: "",
    avatarColor: "#0F766E",
    status: data.status,
    creditLimit: data.creditLimit,
    address: data.address?.trim() || data.village.trim(),
    email: data.email?.trim() || "",
  };

  mockDb.customers = [customer, ...mockDb.customers];
  return customer;
}

export function updateCustomer(
  id: string,
  raw: CustomerUpdateInput,
): Customer {
  const index = mockDb.customers.findIndex((c) => c.id === id);
  if (index < 0) throw new Error("Customer not found");

  const parsed = customerUpdateSchema.parse({
    ...raw,
    phone: raw.phone !== undefined ? digitsPhone(raw.phone) : undefined,
  });

  if (parsed.phone) {
    const clash = mockDb.customers.some(
      (c) => c.id !== id && c.phone === parsed.phone,
    );
    if (clash) throw new Error("A customer with this phone already exists");
  }

  const current = mockDb.customers[index];
  const updated: Customer = {
    ...current,
    ...parsed,
    name: parsed.name?.trim() ?? current.name,
    village: parsed.village?.trim() ?? current.village,
    gst: parsed.gst !== undefined ? parsed.gst.trim() : current.gst,
    address:
      parsed.address !== undefined
        ? parsed.address.trim() || current.address
        : current.address,
    email: parsed.email !== undefined ? parsed.email.trim() : current.email,
  };

  mockDb.customers = [
    ...mockDb.customers.slice(0, index),
    updated,
    ...mockDb.customers.slice(index + 1),
  ];
  return updated;
}

export function refreshCustomersModuleData() {
  return getCustomersModuleData();
}
