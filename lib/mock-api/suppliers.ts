import { mockDb } from "@/lib/mock-db";
import type { ReceivedStock, Supplier, SupplierOrder } from "@/types/dashboard";
import {
  supplierCreateSchema,
  supplierOrderSchema,
  type SupplierCreateInput,
  type SupplierOrderInput,
} from "@/lib/validations/supplier";

const AVATAR_COLORS = [
  "#0F766E",
  "#0369A1",
  "#7C3AED",
  "#DB2777",
  "#EA580C",
  "#16A34A",
  "#CA8A04",
  "#64748B",
];

function nextOrderNumber() {
  const seq = mockDb.supplierOrders.length + 5000;
  return `PO-${seq + 1}`;
}

function nextReceiptNumber() {
  const seq = mockDb.receivedStock.length + 7000;
  return `GRN-${seq + 1}`;
}

export function createSupplier(raw: SupplierCreateInput): Supplier {
  const data = supplierCreateSchema.parse({
    ...raw,
    phone: raw.phone.replace(/\D/g, "").slice(0, 10),
  });
  const supplier: Supplier = {
    id: `sup${Date.now().toString(36)}`,
    name: data.name.trim(),
    phone: data.phone.trim(),
    email: data.email?.trim() || "",
    gst: data.gst?.trim() || "",
    address: data.address.trim(),
    contactPerson: data.contactPerson.trim(),
    status: data.status ?? "Active",
    avatarColor: AVATAR_COLORS[mockDb.suppliers.length % AVATAR_COLORS.length],
    notes: data.notes?.trim() || "",
    createdAt: new Date().toISOString(),
  };
  mockDb.suppliers = [...mockDb.suppliers, supplier];
  return supplier;
}

export function createSupplierOrder(raw: SupplierOrderInput): SupplierOrder {
  const data = supplierOrderSchema.parse(raw);
  const supplier = mockDb.suppliers.find((s) => s.id === data.supplierId);
  if (!supplier) throw new Error("Supplier not found");
  if (supplier.status !== "Active") {
    throw new Error("Cannot order from an inactive supplier");
  }
  const material = mockDb.materials.find((m) => m.id === data.materialId);
  if (!material) throw new Error("Material not found");

  const totalAmount = Math.round(data.quantity * data.unitPrice);
  const now = new Date().toISOString();
  const order: SupplierOrder = {
    id: `so${Date.now().toString(36)}`,
    orderNumber: nextOrderNumber(),
    supplierId: data.supplierId,
    materialId: data.materialId,
    quantity: data.quantity,
    unitPrice: data.unitPrice,
    totalAmount,
    status: "Ordered",
    orderedAt: now,
    notes: data.notes?.trim() || "",
    createdBy: "SVK Super Admin",
  };

  mockDb.supplierOrders = [order, ...mockDb.supplierOrders];

  if (data.markReceived) {
    receiveSupplierOrder(order.id);
  }

  return mockDb.supplierOrders.find((o) => o.id === order.id) ?? order;
}

export function receiveSupplierOrder(orderId: string): ReceivedStock {
  const order = mockDb.supplierOrders.find((o) => o.id === orderId);
  if (!order) throw new Error("Order not found");
  if (order.status === "Received") {
    const existing = mockDb.receivedStock.find((r) => r.orderId === orderId);
    if (existing) return existing;
  }
  if (order.status === "Cancelled") {
    throw new Error("Cannot receive a cancelled order");
  }

  const now = new Date().toISOString();
  const receipt: ReceivedStock = {
    id: `rs${Date.now().toString(36)}`,
    receiptNumber: nextReceiptNumber(),
    orderId: order.id,
    supplierId: order.supplierId,
    materialId: order.materialId,
    quantity: order.quantity,
    unitPrice: order.unitPrice,
    totalAmount: order.totalAmount,
    receivedAt: now,
    receivedBy: "SVK Super Admin",
    notes: order.notes || "Stock received",
  };

  mockDb.receivedStock = [receipt, ...mockDb.receivedStock];
  mockDb.supplierOrders = mockDb.supplierOrders.map((o) =>
    o.id === orderId
      ? { ...o, status: "Received" as const, receivedAt: now }
      : o,
  );

  mockDb.materials = mockDb.materials.map((m) => {
    if (m.id !== order.materialId) return m;
    return {
      ...m,
      openingStock: m.openingStock + order.quantity,
      stock: m.stock + order.quantity,
      purchasePrice: order.unitPrice,
      lastUpdated: now,
      supplier:
        mockDb.suppliers.find((s) => s.id === order.supplierId)?.name ??
        m.supplier,
    };
  });

  return receipt;
}
