import { mockDb } from "@/lib/mock-db";
import type { Customer, LedgerEntry, Sale } from "@/types/dashboard";
import {
  counterSaleSchema,
  type CounterSaleInput,
} from "@/lib/validations/counter-sale";
import {
  customerPaymentSchema,
  type CustomerPaymentInput,
} from "@/lib/validations/customer-payment";

function remainingStock(materialId: string) {
  const material = mockDb.materials.find((m) => m.id === materialId);
  if (!material) return 0;
  const fromSales = mockDb.sales
    .filter((s) => s.materialId === materialId)
    .reduce((sum, s) => sum + s.quantity, 0);
  return Math.max(
    0,
    material.openingStock - fromSales - (material.recordedSoldStock ?? 0),
  );
}

function nextInvoiceNumber() {
  const nums = mockDb.sales.map((s) => {
    const m = s.invoiceNumber.match(/INV-2026-(\d+)/);
    return m ? Number(m[1]) : 0;
  });
  const highest = nums.length > 0 ? Math.max(...nums) : 1000;
  return `INV-2026-${highest + 1}`;
}

function money(n: number) {
  return Number(Math.max(0, n).toFixed(2));
}

function lineTotal(
  qty: number,
  sell: number,
  gstPercent: number,
  discount: number,
) {
  const amount = qty * sell;
  const gst = amount * (gstPercent / 100);
  return money(amount + gst - discount);
}

function saleLineTotal(s: Sale) {
  return lineTotal(s.quantity, s.sellingPrice, s.gstPercent, s.discount ?? 0);
}

/** Recompute customer aggregates from sales — single source of truth */
export function syncCustomerFinancials(customerId: string) {
  const rows = mockDb.sales.filter((s) => s.customerId === customerId);
  const totalPurchased = money(
    rows.reduce((sum, s) => sum + saleLineTotal(s), 0),
  );
  const paidAmount = money(rows.reduce((sum, s) => sum + s.paid, 0));
  const pendingAmount = money(rows.reduce((sum, s) => sum + s.pending, 0));
  const paidRows = rows.filter((s) => s.paid > 0);
  const lastPaymentDate =
    paidRows.length > 0
      ? [...paidRows].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        )[0].date
      : "";

  mockDb.customers = mockDb.customers.map((c) =>
    c.id === customerId
      ? {
          ...c,
          totalPurchased,
          paidAmount,
          pendingAmount,
          lastPaymentDate,
        }
      : c,
  );
}

function lastLedgerBalance(customerId: string) {
  const rows = mockDb.ledger
    .filter((l) => l.customerId === customerId)
    .sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  return rows.at(-1)?.balance ?? 0;
}

function appendLedgerForOrder(input: {
  customerId: string;
  saleId: string;
  invoiceNumber: string;
  grandTotal: number;
  paidAmount: number;
  paymentMode: string;
  date: string;
  createdBy: string;
}) {
  const stamp = Date.now().toString(36);
  let balance = lastLedgerBalance(input.customerId) + input.grandTotal;

  const invoiceEntry: LedgerEntry = {
    id: `led-${stamp}-inv`,
    customerId: input.customerId,
    saleId: input.saleId,
    type: "Invoice",
    description: `Invoice ${input.invoiceNumber}`,
    debit: input.grandTotal,
    credit: 0,
    balance,
    date: input.date,
    createdBy: input.createdBy,
    paymentType: "Invoice",
    referenceNumber: input.invoiceNumber,
  };

  const entries: LedgerEntry[] = [invoiceEntry];

  if (input.paidAmount > 0) {
    balance -= input.paidAmount;
    entries.push({
      id: `led-${stamp}-pay`,
      customerId: input.customerId,
      saleId: input.saleId,
      type: "Payment",
      description: `Payment against ${input.invoiceNumber}`,
      debit: 0,
      credit: input.paidAmount,
      balance,
      date: input.date,
      createdBy: input.createdBy,
      paymentType: input.paymentMode,
      referenceNumber: `TXN-${input.invoiceNumber.replace(/\D/g, "")}`,
    });
  }

  mockDb.ledger = [...entries, ...mockDb.ledger];
}

export function getActiveCustomersForSale() {
  return [...mockDb.customers]
    .filter((c) => c.status === "Active")
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Find by phone or create a walk-in customer for counter checkout */
export function ensureWalkInCustomer(input: {
  name: string;
  phone: string;
  village?: string;
  gst?: string;
}): Customer {
  const name = input.name.trim();
  const phone = input.phone.trim().replace(/\s+/g, "");
  if (!name) throw new Error("Customer name is required");
  if (!/^\d{10}$/.test(phone)) {
    throw new Error("Enter a valid 10-digit phone number");
  }

  const existing = mockDb.customers.find((c) => c.phone === phone);
  if (existing) {
    if (existing.status !== "Active") {
      throw new Error("This customer is not active");
    }
    mockDb.customers = mockDb.customers.map((c) =>
      c.id === existing.id
        ? {
            ...c,
            name,
            village: input.village?.trim() || c.village,
            gst: input.gst?.trim() || c.gst,
          }
        : c,
    );
    return mockDb.customers.find((c) => c.id === existing.id)!;
  }

  const customer: Customer = {
    id: `c-walkin-${Date.now().toString(36)}`,
    name,
    phone,
    village: input.village?.trim() || "Walk-in",
    gst: input.gst?.trim() || "",
    totalPurchased: 0,
    paidAmount: 0,
    pendingAmount: 0,
    lastPaymentDate: "",
    avatarColor: "#0F766E",
    status: "Active",
    creditLimit: 100000,
    address: input.village?.trim() || "Walk-in counter",
    email: "",
  };
  mockDb.customers = [customer, ...mockDb.customers];
  return customer;
}

export function getSellableMaterialsTree() {
  const categories = mockDb.categories
    .filter((c) => c.isActive)
    .sort((a, b) => a.name.localeCompare(b.name));

  return categories.map((category) => {
    const subs = mockDb.subCategories
      .filter((s) => s.categoryId === category.id && s.isActive)
      .sort((a, b) => a.name.localeCompare(b.name));

    return {
      id: category.id,
      name: category.name,
      subCategories: subs.map((sub) => ({
        id: sub.id,
        name: sub.name,
        materials: mockDb.materials
          .filter((m) => {
            if (m.status !== "Active") return false;
            if (m.subCategoryId) return m.subCategoryId === sub.id;
            return (
              (m.categoryId === category.id ||
                m.category.toLowerCase() === category.name.toLowerCase()) &&
              (m.subCategory ?? "").toLowerCase() === sub.name.toLowerCase()
            );
          })
          .map((m) => ({
            id: m.id,
            name: m.name,
            brand: m.brand,
            sku: m.sku,
            unit: m.unit,
            sellingPrice: m.sellingPrice,
            purchasePrice: m.purchasePrice,
            gstPercent: m.gstPercent,
            stock: remainingStock(m.id),
            imageEmoji: m.imageEmoji,
            imageUrl: m.imageUrl,
            categoryId: category.id,
            categoryName: category.name,
            subCategoryId: sub.id,
            subCategoryName: sub.name,
          })),
      })),
    };
  });
}

export function getEnrichedSalesList() {
  const customerMap = new Map(mockDb.customers.map((c) => [c.id, c.name]));
  const materialMap = new Map(mockDb.materials.map((m) => [m.id, m.name]));

  return [...mockDb.sales]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map((sale) => ({
      ...sale,
      customerName: customerMap.get(sale.customerId) ?? "Unknown",
      materialName: materialMap.get(sale.materialId) ?? "Unknown",
    }));
}

export function createCounterSale(raw: CounterSaleInput): {
  invoiceNumber: string;
  sales: Sale[];
  grandTotal: number;
} {
  const data = counterSaleSchema.parse(raw);
  const customer = mockDb.customers.find((c) => c.id === data.customerId);
  if (!customer) throw new Error("Customer not found");
  if (customer.status !== "Active") {
    throw new Error("Only active customers can place an order");
  }

  const prepared = data.lines.map((line) => {
    const material = mockDb.materials.find((m) => m.id === line.materialId);
    if (!material) throw new Error("Material not found");
    if (material.status !== "Active") {
      throw new Error(`${material.name} is inactive`);
    }
    const stock = remainingStock(material.id);
    if (line.quantity > stock) {
      throw new Error(
        `Insufficient stock for ${material.name}. Available: ${stock} ${material.unit}`,
      );
    }
    const discount = line.discount ?? 0;
    const total = lineTotal(
      line.quantity,
      material.sellingPrice,
      material.gstPercent,
      discount,
    );
    return { line, material, discount, total };
  });

  const grandTotal = money(prepared.reduce((sum, p) => sum + p.total, 0));
  if (data.paidAmount > grandTotal + 0.01) {
    throw new Error("Paid amount cannot exceed bill total");
  }

  const paidAmount = money(Math.min(data.paidAmount, grandTotal));
  const pendingAmount = money(grandTotal - paidAmount);
  const status: Sale["status"] =
    pendingAmount <= 0.001
      ? "Paid"
      : paidAmount <= 0.001
        ? "Unpaid"
        : "Partial";

  if (data.paymentMode === "Credit" && paidAmount > 0) {
    throw new Error("Credit orders must have paid amount 0 — collect later from the customer page");
  }

  const projectedOutstanding = money(customer.pendingAmount + pendingAmount);
  if (pendingAmount > 0 && projectedOutstanding > customer.creditLimit + 0.01) {
    throw new Error(
      `Credit limit exceeded. Limit ${customer.creditLimit.toLocaleString("en-IN")}, projected outstanding ${projectedOutstanding.toLocaleString("en-IN")}`,
    );
  }

  const invoiceNumber = nextInvoiceNumber();
  const now = new Date().toISOString();
  const remarks = data.remarks?.trim() || "Walk-in order";
  const createdBy = "SVK Super Admin";
  const stamp = Date.now().toString(36);

  let allocatedPaid = 0;
  const sales: Sale[] = prepared.map((p, index) => {
    const isLast = index === prepared.length - 1;
    let linePaid = 0;
    if (grandTotal > 0 && paidAmount > 0) {
      linePaid = isLast
        ? money(paidAmount - allocatedPaid)
        : money((paidAmount * p.total) / grandTotal);
      allocatedPaid = money(allocatedPaid + linePaid);
    }
    const linePending = money(p.total - linePaid);

    return {
      id: `sale-${stamp}-${index}`,
      invoiceNumber,
      customerId: customer.id,
      materialId: p.material.id,
      date: now,
      quantity: p.line.quantity,
      purchasePrice: p.material.purchasePrice,
      sellingPrice: p.material.sellingPrice,
      gstPercent: p.material.gstPercent,
      discount: p.discount,
      paid: linePaid,
      pending: linePending,
      createdBy,
      status,
      paymentMode: data.paymentMode,
      remarks,
    };
  });

  mockDb.sales = [...sales, ...mockDb.sales];

  // Keep cached on-hand stock aligned with sales
  for (const s of sales) {
    const remaining = remainingStock(s.materialId);
    mockDb.materials = mockDb.materials.map((m) =>
      m.id === s.materialId ? { ...m, stock: remaining } : m,
    );
  }

  syncCustomerFinancials(customer.id);

  appendLedgerForOrder({
    customerId: customer.id,
    saleId: sales[0].id,
    invoiceNumber,
    grandTotal,
    paidAmount,
    paymentMode: data.paymentMode,
    date: now,
    createdBy,
  });

  return { invoiceNumber, sales, grandTotal };
}

/**
 * Record a later payment against a customer's outstanding balance.
 * Allocates FIFO across oldest unpaid/partial sale lines first.
 */
export function recordCustomerPayment(raw: CustomerPaymentInput): {
  amount: number;
  previousOutstanding: number;
  remainingOutstanding: number;
  allocations: { invoiceNumber: string; amount: number }[];
} {
  const data = customerPaymentSchema.parse(raw);
  const customer = mockDb.customers.find((c) => c.id === data.customerId);
  if (!customer) throw new Error("Customer not found");

  const outstanding = [...mockDb.sales]
    .filter((s) => s.customerId === data.customerId && s.pending > 0)
    .sort((a, b) => {
      const byDate = new Date(a.date).getTime() - new Date(b.date).getTime();
      if (byDate !== 0) return byDate;
      const byInv = a.invoiceNumber.localeCompare(b.invoiceNumber);
      if (byInv !== 0) return byInv;
      return a.id.localeCompare(b.id);
    });

  const previousOutstanding = outstanding.reduce((sum, s) => sum + s.pending, 0);
  if (previousOutstanding <= 0) {
    throw new Error("No outstanding balance for this customer");
  }
  if (data.amount > previousOutstanding + 0.01) {
    throw new Error(
      `Payment exceeds outstanding ${previousOutstanding.toFixed(2)}`,
    );
  }

  let remaining = Math.min(data.amount, previousOutstanding);
  const appliedBySale = new Map<string, number>();
  const allocationMap = new Map<string, number>();
  let firstSaleId: string | undefined;

  for (const sale of outstanding) {
    if (remaining <= 0) break;
    const apply = Math.min(sale.pending, remaining);
    if (apply <= 0) continue;
    if (!firstSaleId) firstSaleId = sale.id;
    appliedBySale.set(sale.id, apply);
    allocationMap.set(
      sale.invoiceNumber,
      (allocationMap.get(sale.invoiceNumber) ?? 0) + apply,
    );
    remaining -= apply;
  }

  const paidNow = data.amount - remaining;
  const paymentDate = data.date?.trim() || new Date().toISOString();
  const createdBy = "SVK Super Admin";
  const remarks = data.remarks?.trim();

  mockDb.sales = mockDb.sales.map((sale) => {
    const apply = appliedBySale.get(sale.id);
    if (!apply) return sale;
    const paid = sale.paid + apply;
    const pending = Math.max(0, sale.pending - apply);
    const status: Sale["status"] =
      pending === 0 ? "Paid" : paid === 0 ? "Unpaid" : "Partial";
    return { ...sale, paid, pending, status };
  });

  const invoiceList = [...allocationMap.keys()].join(", ");
  const balance = lastLedgerBalance(customer.id) - paidNow;
  const stamp = Date.now().toString(36);
  const paymentEntry: LedgerEntry = {
    id: `led-${stamp}-pay`,
    customerId: customer.id,
    saleId: firstSaleId,
    type: "Payment",
    description: remarks
      ? `Payment received — ${remarks}`
      : `Payment against ${invoiceList}`,
    debit: 0,
    credit: paidNow,
    balance: Math.max(0, balance),
    date: paymentDate,
    createdBy,
    paymentType: data.paymentMode,
    referenceNumber: `TXN-${stamp.toUpperCase()}`,
  };
  mockDb.ledger = [paymentEntry, ...mockDb.ledger];

  syncCustomerFinancials(customer.id);
  mockDb.customers = mockDb.customers.map((c) =>
    c.id === customer.id ? { ...c, lastPaymentDate: paymentDate } : c,
  );

  const remainingOutstanding = mockDb.sales
    .filter((s) => s.customerId === customer.id)
    .reduce((sum, s) => sum + s.pending, 0);

  return {
    amount: paidNow,
    previousOutstanding,
    remainingOutstanding,
    allocations: [...allocationMap.entries()].map(([invoiceNumber, amount]) => ({
      invoiceNumber,
      amount,
    })),
  };
}

