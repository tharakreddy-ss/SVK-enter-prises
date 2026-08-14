import type {
  Activity,
  Customer,
  LedgerEntry,
  NotificationItem,
  PriceUpdate,
  ReceivedStock,
  Sale,
  SupplierOrder,
  WebEnquiry,
  WebOrder,
} from "@/types/dashboard";
import {
  customers as baseCustomers,
  materials as baseMaterials,
  suppliers,
  users,
  staff,
  catalogCategories,
  catalogSubCategories,
} from "./seed-static";
import { daysAgo } from "./utils";

const CREATORS = [
  "SVK Super Admin",
  "Ravi Kumar",
  "Priya Sales",
  "Suresh Babu",
  "Divya Billing",
];

function lineTotal(
  qty: number,
  sell: number,
  gstPercent: number,
  discount: number,
) {
  const amount = qty * sell;
  const gst = amount * (gstPercent / 100);
  return Number(Math.max(0, amount + gst - discount).toFixed(2));
}

/** 10 seeded sales — mix of Paid / Partial / Unpaid across active customers */
function generateSales(): Sale[] {
  const specs: {
    customerId: string;
    materialId: string;
    days: number;
    qty: number;
    discount: number;
    /** 0 = unpaid, 0.5 = partial, 1 = paid */
    paidRatio: number;
    mode: string;
  }[] = [
    { customerId: "c1", materialId: "m1", days: 1, qty: 20, discount: 0, paidRatio: 1, mode: "UPI" },
    { customerId: "c2", materialId: "m2", days: 2, qty: 500, discount: 200, paidRatio: 0.5, mode: "Cash" },
    { customerId: "c3", materialId: "m3", days: 3, qty: 10, discount: 0, paidRatio: 0, mode: "Credit" },
    { customerId: "c4", materialId: "m4", days: 4, qty: 2, discount: 0, paidRatio: 1, mode: "Bank Transfer" },
    { customerId: "c5", materialId: "m5", days: 5, qty: 1000, discount: 500, paidRatio: 0.4, mode: "Cheque" },
    { customerId: "c6", materialId: "m6", days: 6, qty: 40, discount: 0, paidRatio: 1, mode: "UPI" },
    { customerId: "c7", materialId: "m7", days: 7, qty: 4, discount: 100, paidRatio: 0, mode: "Credit" },
    { customerId: "c8", materialId: "m9", days: 8, qty: 3, discount: 0, paidRatio: 1, mode: "Cash" },
    { customerId: "c10", materialId: "m2", days: 9, qty: 800, discount: 0, paidRatio: 0.6, mode: "Bank Transfer" },
    { customerId: "c1", materialId: "m10", days: 10, qty: 5, discount: 0, paidRatio: 0.5, mode: "UPI" },
  ];

  return specs.map((s, i) => {
    const material = baseMaterials.find((m) => m.id === s.materialId)!;
    const total = lineTotal(
      s.qty,
      material.sellingPrice,
      material.gstPercent,
      s.discount,
    );
    const paid =
      s.paidRatio >= 1
        ? total
        : s.paidRatio <= 0
          ? 0
          : Number((total * s.paidRatio).toFixed(2));
    const pending = Number((total - paid).toFixed(2));
    const status: Sale["status"] =
      pending <= 0.001 ? "Paid" : paid <= 0.001 ? "Unpaid" : "Partial";
    const date = daysAgo(s.days);
    date.setHours(10 + (i % 6), 15 + i * 3, 0, 0);

    return {
      id: `sale-${i + 1}`,
      invoiceNumber: `INV-2026-${1001 + i}`,
      customerId: s.customerId,
      materialId: s.materialId,
      date: date.toISOString(),
      quantity: s.qty,
      purchasePrice: material.purchasePrice,
      sellingPrice: material.sellingPrice,
      gstPercent: material.gstPercent,
      discount: s.discount,
      paid: status === "Paid" ? total : paid,
      pending: status === "Paid" ? 0 : pending,
      createdBy: CREATORS[i % CREATORS.length],
      status: status === "Paid" ? "Paid" : status,
      paymentMode: s.mode,
      remarks: status === "Unpaid" ? "Credit sale" : "Counter / delivery sale",
    };
  });
}

function syncCustomerFinancials(
  customers: Customer[],
  sales: Sale[],
): Customer[] {
  return customers.map((c) => {
    const rows = sales.filter((s) => s.customerId === c.id);
    const totalPurchased = rows.reduce(
      (sum, s) =>
        sum + lineTotal(s.quantity, s.sellingPrice, s.gstPercent, s.discount),
      0,
    );
    const paidAmount = rows.reduce((sum, s) => sum + s.paid, 0);
    const pendingAmount = rows.reduce((sum, s) => sum + s.pending, 0);
    const paidRows = rows.filter((s) => s.paid > 0);
    const lastPaymentDate =
      paidRows.length > 0
        ? [...paidRows].sort(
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

function applyStockFromSales() {
  const soldByMaterial = new Map<string, number>();
  for (const s of sales) {
    soldByMaterial.set(
      s.materialId,
      (soldByMaterial.get(s.materialId) ?? 0) + s.quantity,
    );
  }

  return baseMaterials.map((m) => {
    const sold = soldByMaterial.get(m.id) ?? 0;
    const stock = Math.max(0, m.openingStock - sold - (m.recordedSoldStock ?? 0));
    return { ...m, stock };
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
  let seq = 1;

  for (const [customerId, rows] of byCustomer) {
    const ordered = [...rows].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
    let balance = 0;
    for (const s of ordered) {
      const total = lineTotal(
        s.quantity,
        s.sellingPrice,
        s.gstPercent,
        s.discount,
      );
      balance += total;
      entries.push({
        id: `led-${seq++}`,
        customerId,
        saleId: s.id,
        type: "Invoice",
        description: `Invoice ${s.invoiceNumber}`,
        debit: total,
        credit: 0,
        balance,
        date: s.date,
        createdBy: s.createdBy,
        paymentType: "Invoice",
        referenceNumber: s.invoiceNumber,
      });

      if (s.paid > 0) {
        balance -= s.paid;
        const payDate = new Date(s.date);
        payDate.setMinutes(payDate.getMinutes() + 5);
        entries.push({
          id: `led-${seq++}`,
          customerId,
          saleId: s.id,
          type: "Payment",
          description: `Payment for ${s.invoiceNumber}`,
          debit: 0,
          credit: s.paid,
          balance,
          date: payDate.toISOString(),
          createdBy: s.createdBy,
          paymentType: s.paymentMode ?? "Cash",
          referenceNumber: s.invoiceNumber,
        });
      }
    }
  }

  return entries.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

function generateSupplierOrders(): {
  orders: SupplierOrder[];
  received: ReceivedStock[];
} {
  const orders: SupplierOrder[] = [];
  const received: ReceivedStock[] = [];

  for (let i = 0; i < 10; i++) {
    const supplier = suppliers[i];
    const material = baseMaterials[i];
    const qty =
      material.category === "Iron" || material.category === "Bricks"
        ? 200 + i * 50
        : 30 + i * 5;
    const unitPrice = material.purchasePrice;
    const totalAmount = qty * unitPrice;
    const orderedAt = daysAgo(25 - i * 2).toISOString();
    const isReceived = i < 7;
    const orderId = `so${i + 1}`;
    const orderNumber = `PO-${5001 + i}`;

    orders.push({
      id: orderId,
      orderNumber,
      supplierId: supplier.id,
      materialId: material.id,
      quantity: qty,
      unitPrice,
      totalAmount,
      status: isReceived ? "Received" : "Ordered",
      orderedAt,
      receivedAt: isReceived ? daysAgo(22 - i * 2).toISOString() : undefined,
      notes: isReceived ? "Stock verified on arrival" : "Awaiting delivery",
      createdBy: "SVK Super Admin",
    });

    if (isReceived) {
      received.push({
        id: `rs${i + 1}`,
        receiptNumber: `GRN-${7001 + i}`,
        orderId,
        supplierId: supplier.id,
        materialId: material.id,
        quantity: qty,
        unitPrice,
        totalAmount,
        receivedAt: daysAgo(22 - i * 2).toISOString(),
        receivedBy: "SVK Super Admin",
        notes: "Added to warehouse stock",
      });
    }
  }

  return { orders, received };
}

function generatePriceHistory(): PriceUpdate[] {
  return baseMaterials.map((m, i) => {
    const factor = 1 + (0.03 + i * 0.005);
    return {
      id: `pu-${i + 1}`,
      materialId: m.id,
      oldPurchase: Math.round(m.purchasePrice / factor),
      newPurchase: m.purchasePrice,
      oldSell: Math.round(m.sellingPrice / factor),
      newSell: m.sellingPrice,
      changedAt: daysAgo(12 - i).toISOString(),
      updatedBy: CREATORS[i % CREATORS.length],
      reason: i % 2 === 0 ? "Market rate increase" : "Supplier revision",
    };
  });
}

function generateActivities(): Activity[] {
  const templates: Omit<Activity, "id" | "timestamp">[] = [
    { type: "invoice", message: "Invoice INV-2026-1001 created for Ramesh Traders", user: "Priya Sales" },
    { type: "payment", message: "Partial payment collected from Sai Hardware", user: "Ravi Kumar" },
    { type: "stock", message: "GRN received for UltraTech OPC 53", user: "Suresh Babu" },
    { type: "price", message: "Price updated for JSW TMT 12mm", user: "SVK Super Admin" },
    { type: "customer", message: "Customer Anil Constructions verified", user: "Ravi Kumar" },
    { type: "ledger", message: "Ledger synced after credit sale to Srinivasa Constructions", user: "Suresh Babu" },
    { type: "user", message: "Staff Priya Sales marked active", user: "SVK Super Admin" },
    { type: "settings", message: "Invoice settings reviewed", user: "SVK Super Admin" },
    { type: "invoice", message: "Invoice INV-2026-1009 issued to Venkat Steels", user: "Divya Billing" },
    { type: "payment", message: "UPI settlement posted for Lakshmi Agencies", user: "Anitha Cash" },
  ];

  return templates.map((t, i) => ({
    id: `act-${i + 1}`,
    ...t,
    timestamp: daysAgo(i).toISOString(),
  }));
}

function generateNotifications(): NotificationItem[] {
  return [
    {
      id: "n1",
      title: "Pending payment",
      body: "Srinivasa Constructions has unpaid invoice INV-2026-1003",
      type: "payment",
      time: "12m ago",
      read: false,
    },
    {
      id: "n2",
      title: "Low stock watch",
      body: "Monitor washed river sand after recent loads",
      type: "stock",
      time: "1h ago",
      read: false,
    },
    {
      id: "n3",
      title: "Today's collection",
      body: "Follow up on 3 partial payment accounts",
      type: "task",
      time: "2h ago",
      read: true,
    },
    {
      id: "n4",
      title: "PO awaiting delivery",
      body: "3 supplier orders still marked Ordered",
      type: "info",
      time: "3h ago",
      read: false,
    },
    {
      id: "n5",
      title: "Credit hold",
      body: "Padma Traders is on credit hold — block new credit sales",
      type: "payment",
      time: "5h ago",
      read: false,
    },
    {
      id: "n6",
      title: "Staff leave",
      body: "Naresh Supervisor is On Leave this week",
      type: "task",
      time: "6h ago",
      read: true,
    },
    {
      id: "n7",
      title: "Price revision",
      body: "Asian Paints emulsion price updated in catalog",
      type: "info",
      time: "8h ago",
      read: false,
    },
    {
      id: "n8",
      title: "GRN posted",
      body: "Stock received against PO-5001 to PO-5007",
      type: "stock",
      time: "1d ago",
      read: true,
    },
    {
      id: "n9",
      title: "Outstanding",
      body: "Anil Constructions / Balaji Infra have open balances",
      type: "payment",
      time: "1d ago",
      read: false,
    },
    {
      id: "n10",
      title: "Daily summary",
      body: "10 invoices seeded — review Sales and Finance modules",
      type: "task",
      time: "1d ago",
      read: true,
    },
  ];
}

const sales = generateSales();
const customers = syncCustomerFinancials([...baseCustomers], sales);
const materials = applyStockFromSales();
const ledger = generateLedger(sales);
const { orders: supplierOrders, received: receivedStock } =
  generateSupplierOrders();
const priceHistory = generatePriceHistory();
const activities = generateActivities();
const notifications = generateNotifications();

export const MOCK_DB_KEYS = [
  "customers",
  "materials",
  "categories",
  "subCategories",
  "sales",
  "ledger",
  "priceHistory",
  "users",
  "staff",
  "activities",
  "notifications",
  "suppliers",
  "supplierOrders",
  "receivedStock",
  "enquiries",
  "webOrders",
] as const;

export type MockDbKey = (typeof MOCK_DB_KEYS)[number];

type MockDbStore = {
  customers: Customer[];
  materials: ReturnType<typeof applyStockFromSales>;
  categories: typeof catalogCategories;
  subCategories: typeof catalogSubCategories;
  sales: Sale[];
  ledger: LedgerEntry[];
  priceHistory: PriceUpdate[];
  users: typeof users;
  staff: typeof staff;
  activities: Activity[];
  notifications: NotificationItem[];
  suppliers: typeof suppliers;
  supplierOrders: SupplierOrder[];
  receivedStock: ReceivedStock[];
  enquiries: WebEnquiry[];
  webOrders: WebOrder[];
};

const store: MockDbStore = {
  customers,
  materials,
  categories: [...catalogCategories],
  subCategories: [...catalogSubCategories],
  sales,
  ledger,
  priceHistory,
  users,
  staff: [...staff],
  activities,
  notifications,
  suppliers: [...suppliers],
  supplierOrders,
  receivedStock,
  enquiries: [] as WebEnquiry[],
  webOrders: [] as WebOrder[],
};

let silentApply = false;
let persistHandler: ((keys: MockDbKey[]) => void) | null = null;
const dirtyKeys = new Set<MockDbKey>();
let persistTimer: ReturnType<typeof setTimeout> | null = null;

export function setMockDbPersistHandler(
  handler: ((keys: MockDbKey[]) => void) | null,
) {
  persistHandler = handler;
}

function queuePersist(key: MockDbKey) {
  if (silentApply || !persistHandler) return;
  dirtyKeys.add(key);
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    const keys = [...dirtyKeys];
    dirtyKeys.clear();
    persistHandler?.(keys);
  }, 50);
}

export const mockDb: MockDbStore = new Proxy(store, {
  set(target, prop, value) {
    Reflect.set(target, prop, value);
    if (typeof prop === "string" && MOCK_DB_KEYS.includes(prop as MockDbKey)) {
      queuePersist(prop as MockDbKey);
    }
    return true;
  },
});

export function applyMockDbPatch(
  patch: Partial<Record<MockDbKey, unknown>>,
  options?: { silent?: boolean },
) {
  silentApply = options?.silent ?? true;
  try {
    for (const key of MOCK_DB_KEYS) {
      if (key in patch && patch[key] != null) {
        Reflect.set(store, key, patch[key]);
      }
    }
  } finally {
    silentApply = false;
  }
}

export function serializeMockDb(keys: MockDbKey[] = [...MOCK_DB_KEYS]) {
  const payload: Partial<Record<MockDbKey, unknown>> = {};
  for (const key of keys) {
    payload[key] = store[key];
  }
  return payload;
}
