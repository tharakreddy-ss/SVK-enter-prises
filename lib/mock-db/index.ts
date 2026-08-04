import type {
  Activity,
  Customer,
  LedgerEntry,
  NotificationItem,
  PriceUpdate,
  Sale,
} from "@/types/dashboard";
import { customers as baseCustomers, materials, users } from "./seed-static";
import { createSeededRandom, daysAgo } from "./utils";

const creators = ["SVK Super Admin", "Ravi Kumar", "Suresh Babu", "Priya Sales"];

function generateSales(): Sale[] {
  const rand = createSeededRandom(20260730);
  const sales: Sale[] = [];
  let invoice = 1000;

  // At least 30 sales per material for inventory drawer history
  for (const material of materials) {
    for (let i = 0; i < 30; i++) {
      const dayOffset = Math.floor(rand() * 30);
      const date = daysAgo(dayOffset);
      const customer = baseCustomers[Math.floor(rand() * baseCustomers.length)];
      const maxQty =
        material.category === "Iron"
          ? Math.max(20, Math.floor(material.openingStock / 80))
          : Math.max(5, Math.floor(material.openingStock / 60));
      const quantity = Math.max(1, Math.round(1 + rand() * maxQty));
      const purchasePrice = material.purchasePrice;
      const sellingPrice = material.sellingPrice;
      const gstPercent = material.gstPercent;
      const amount = quantity * sellingPrice;
      const gst = amount * (gstPercent / 100);
      const discount = Math.round(rand() * 600);
      const billTotal = Math.max(0, amount + gst - discount);
      const payRatio = 0.45 + rand() * 0.55;
      const paid = Math.round(billTotal * payRatio);
      const pending = Math.max(0, billTotal - paid);
      const status: Sale["status"] =
        pending === 0 ? "Paid" : paid === 0 ? "Unpaid" : "Partial";
      const modes = ["Cash", "UPI", "Bank Transfer", "Cheque", "Credit"];

      sales.push({
        id: `sale-${material.id}-${i + 1}`,
        invoiceNumber: `INV-2026-${String(invoice++)}`,
        customerId: customer.id,
        materialId: material.id,
        date: date.toISOString(),
        quantity,
        purchasePrice,
        sellingPrice,
        gstPercent,
        discount,
        paid,
        pending,
        createdBy: creators[Math.floor(rand() * creators.length)],
        status,
        paymentMode: modes[Math.floor(rand() * modes.length)],
        remarks:
          rand() > 0.7
            ? "Site delivery scheduled"
            : rand() > 0.5
              ? "Counter sale"
              : "Credit terms as agreed",
      });
    }
  }

  return sales.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

function deriveCustomers(sales: Sale[]): Customer[] {
  return baseCustomers.map((c) => {
    const rows = sales.filter((s) => s.customerId === c.id);
    const totalPurchased = rows.reduce((sum, s) => {
      const amount = s.quantity * s.sellingPrice;
      const gst = amount * (s.gstPercent / 100);
      return sum + Math.max(0, amount + gst - (s.discount ?? 0));
    }, 0);
    const paidAmount = rows.reduce((sum, s) => sum + s.paid, 0);
    const pendingAmount = rows.reduce((sum, s) => sum + s.pending, 0);
    const paidRows = rows.filter((s) => s.paid > 0);
    const lastPaymentDate =
      paidRows.length > 0
        ? paidRows.sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          )[0].date
        : "";

    return {
      ...c,
      totalPurchased,
      paidAmount,
      pendingAmount,
      lastPaymentDate,
    };
  });
}

function generateLedger(sales: Sale[]): LedgerEntry[] {
  const byCustomer = new Map<string, Sale[]>();
  for (const s of sales) {
    const list = byCustomer.get(s.customerId) ?? [];
    list.push(s);
    byCustomer.set(s.customerId, list);
  }

  const entries: LedgerEntry[] = [];
  let n = 0;
  const modes = ["Cash", "UPI", "Bank Transfer", "Cheque", "Credit"];

  for (const [customerId, rows] of byCustomer) {
    const sorted = [...rows].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
    let balance = 0;
    for (const s of sorted) {
      const amount = Math.max(
        0,
        s.quantity * s.sellingPrice * (1 + s.gstPercent / 100) - (s.discount ?? 0),
      );
      balance += amount;
      entries.push({
        id: `led-${++n}`,
        customerId,
        saleId: s.id,
        type: "Invoice",
        description: `Invoice ${s.invoiceNumber}`,
        debit: amount,
        credit: 0,
        balance,
        date: s.date,
        createdBy: s.createdBy,
        paymentType: "Invoice",
        referenceNumber: s.invoiceNumber,
      });
      if (s.paid > 0) {
        balance -= s.paid;
        const mode = s.paymentMode ?? modes[n % modes.length];
        entries.push({
          id: `led-${++n}`,
          customerId,
          saleId: s.id,
          type: "Payment",
          description: `Payment against ${s.invoiceNumber}`,
          debit: 0,
          credit: s.paid,
          balance,
          date: s.date,
          createdBy: s.createdBy,
          paymentType: mode,
          referenceNumber: `TXN-${s.invoiceNumber.replace(/\D/g, "")}${String(n).padStart(3, "0")}`,
        });
      }
    }
  }

  return entries.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

function generatePriceHistory(): PriceUpdate[] {
  const rand = createSeededRandom(99);
  const updates: PriceUpdate[] = [];
  for (let i = 0; i < 20; i++) {
    const m = materials[Math.floor(rand() * materials.length)];
    const delta = 0.02 + rand() * 0.08;
    const up = rand() > 0.35;
    const factor = up ? 1 + delta : 1 - delta;
    const oldSell = Math.round(m.sellingPrice / factor);
    const oldPurchase = Math.round(m.purchasePrice / factor);
    updates.push({
      id: `pu-${i + 1}`,
      materialId: m.id,
      oldPurchase,
      newPurchase: m.purchasePrice,
      oldSell,
      newSell: m.sellingPrice,
      changedAt: daysAgo(Math.floor(rand() * 45)).toISOString(),
      updatedBy: creators[Math.floor(rand() * creators.length)],
      reason: up ? "Market rate increase" : "Competitive adjustment",
    });
  }
  return updates.sort(
    (a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
  );
}

function generateActivities(): Activity[] {
  const rand = createSeededRandom(55);
  const templates: Omit<Activity, "id" | "timestamp">[] = [
    { type: "invoice", message: "Invoice created for Ramesh Traders", user: "Priya Sales" },
    { type: "payment", message: "Payment collected from Sai Hardware", user: "Ravi Kumar" },
    { type: "stock", message: "Stock updated for UltraTech Cement", user: "Suresh Babu" },
    { type: "price", message: "Price updated for TMT Iron 12mm", user: "SVK Super Admin" },
    { type: "customer", message: "Customer Anil Constructions onboarded", user: "Ravi Kumar" },
    { type: "ledger", message: "Ledger adjusted for Srinivasa Constructions", user: "Ravi Kumar" },
    { type: "user", message: "Sales executive Priya Sales activated", user: "SVK Super Admin" },
    { type: "settings", message: "Invoice prefix updated to INV-2026", user: "SVK Super Admin" },
    { type: "invoice", message: "Bulk invoice export completed", user: "Suresh Babu" },
    { type: "payment", message: "Overdue reminder sent to Sri Durga Builders", user: "Priya Sales" },
  ];

  return Array.from({ length: 30 }, (_, i) => {
    const t = templates[i % templates.length];
    return {
      id: `act-${i + 1}`,
      ...t,
      message: `${t.message} (#${i + 1})`,
      timestamp: daysAgo(Math.floor(rand() * 14)).toISOString(),
    };
  }).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}

const sales = generateSales();
const customers = deriveCustomers(sales);
const ledger = generateLedger(sales);
const priceHistory = generatePriceHistory();
const activities = generateActivities();

const notifications: NotificationItem[] = [
  {
    id: "n1",
    title: "Pending payment",
    body: "Srinivasa Constructions has overdue balance",
    type: "payment",
    time: "12m ago",
    read: false,
  },
  {
    id: "n2",
    title: "Low stock",
    body: "ACC Cement below minimum stock",
    type: "stock",
    time: "1h ago",
    read: false,
  },
  {
    id: "n3",
    title: "Today's task",
    body: "Follow up on 4 pending collections",
    type: "task",
    time: "2h ago",
    read: true,
  },
  {
    id: "n4",
    title: "Low stock",
    body: "JSW Cement needs reorder",
    type: "stock",
    time: "3h ago",
    read: false,
  },
];

export const mockDb = {
  customers,
  materials: [...materials],
  sales,
  ledger,
  priceHistory,
  users,
  activities,
  notifications,
};
