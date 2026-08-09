import { mockDb } from "@/lib/mock-db";
import { getMaterialById } from "@/lib/mock-api/materials";
import type { WebOrder, WebOrderStatus } from "@/types/dashboard";
import { z } from "zod";

export const webOrderLineSchema = z.object({
  materialId: z.string().min(1),
  quantity: z.coerce.number().positive().max(100_000),
});

export const webOrderSubmitSchema = z.object({
  customerId: z.string().min(1),
  notes: z.string().trim().max(2000).default(""),
  lines: z.array(webOrderLineSchema).min(1).max(30),
});

export type WebOrderSubmitInput = z.infer<typeof webOrderSubmitSchema>;

function nextReference() {
  const n = mockDb.webOrders.length + 1;
  return `ORD-${String(n).padStart(4, "0")}`;
}

export function createWebOrder(raw: WebOrderSubmitInput): WebOrder {
  const data = webOrderSubmitSchema.parse(raw);
  const customer = mockDb.customers.find((c) => c.id === data.customerId);
  if (!customer) throw new Error("Customer not found");
  if (customer.status !== "Active") {
    throw new Error("Customer account is not active");
  }

  const lines = data.lines.map((line) => {
    const material = getMaterialById(line.materialId);
    if (!material || material.status !== "Active") {
      throw new Error("One or more materials are unavailable");
    }
    return {
      materialId: material.id,
      materialName: material.name,
      sku: material.sku,
      unit: material.unit,
      quantity: line.quantity,
      unitPrice: material.sellingPrice,
    };
  });

  const estimateTotal = Number(
    lines
      .reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)
      .toFixed(2),
  );

  const now = new Date().toISOString();
  const order: WebOrder = {
    id: `wo-${Date.now().toString(36)}`,
    reference: nextReference(),
    customerId: customer.id,
    customerName: customer.name,
    phone: customer.phone,
    village: customer.village,
    address: customer.address,
    notes: data.notes.trim(),
    lines,
    status: "New",
    estimateTotal,
    createdAt: now,
    updatedAt: now,
  };

  mockDb.webOrders = [order, ...mockDb.webOrders];
  mockDb.notifications = [
    {
      id: `n-wo-${order.id}`,
      title: `Website order ${order.reference}`,
      body: `${order.customerName} · ${order.lines.length} item(s) · ₹${estimateTotal.toLocaleString("en-IN")}`,
      type: "task",
      time: "Just now",
      read: false,
    },
    ...mockDb.notifications,
  ];

  return order;
}

export function listWebOrders() {
  return [...mockDb.webOrders].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export function listWebOrdersForCustomer(customerId: string) {
  return listWebOrders().filter((o) => o.customerId === customerId);
}

export function getWebOrderByReference(reference: string) {
  const ref = reference.trim().toUpperCase();
  return (
    mockDb.webOrders.find((o) => o.reference.toUpperCase() === ref) ?? null
  );
}

export function updateWebOrderStatus(id: string, status: WebOrderStatus) {
  const row = mockDb.webOrders.find((o) => o.id === id);
  if (!row) throw new Error("Order not found");
  row.status = status;
  row.updatedAt = new Date().toISOString();
  mockDb.webOrders = [...mockDb.webOrders];
  return row;
}

export function getCustomerPurchaseHistory(customerId: string) {
  const customerMap = new Map(mockDb.customers.map((c) => [c.id, c.name]));
  const materialMap = new Map(mockDb.materials.map((m) => [m.id, m.name]));
  const yardSales = [...mockDb.sales]
    .filter((s) => s.customerId === customerId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map((sale) => ({
      kind: "yard" as const,
      id: sale.id,
      reference: sale.invoiceNumber,
      date: sale.date,
      title: materialMap.get(sale.materialId) ?? "Material",
      customerName: customerMap.get(sale.customerId) ?? "—",
      amount:
        sale.quantity * sale.sellingPrice * (1 + sale.gstPercent / 100) -
        sale.discount,
      status: sale.status,
      quantity: sale.quantity,
    }));

  const web = listWebOrdersForCustomer(customerId).map((o) => ({
    kind: "web" as const,
    id: o.id,
    reference: o.reference,
    date: o.createdAt,
    title: `${o.lines.length} material(s)`,
    customerName: o.customerName,
    amount: o.estimateTotal,
    status: o.status,
    quantity: o.lines.reduce((n, l) => n + l.quantity, 0),
  }));

  return [...web, ...yardSales].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}
