import { mockDb } from "@/lib/mock-db";
import { daysAgo, isSameDay, startOfDay } from "@/lib/mock-db/utils";
import type {
  Material,
  MaterialInventoryRow,
  Sale,
} from "@/types/dashboard";

export function saleAmount(s: Sale) {
  return s.quantity * s.sellingPrice;
}

export function saleGst(s: Sale) {
  return saleAmount(s) * (s.gstPercent / 100);
}

export function saleDiscount(s: Sale) {
  return s.discount ?? 0;
}

export function saleTotal(s: Sale) {
  return Math.max(0, saleAmount(s) + saleGst(s) - saleDiscount(s));
}

export function saleProfit(s: Sale) {
  return saleAmount(s) - s.quantity * s.purchasePrice;
}

export function getMaterialsModuleData() {
  const catalogNames = mockDb.categories
    .filter((c) => c.isActive)
    .map((c) => c.name);
  const fallbackNames = ["Cement", "Iron", "Fertilizer"];
  const categoryNames =
    catalogNames.length > 0
      ? catalogNames
      : fallbackNames;

  const rows = mockDb.materials
    .filter((m) => categoryNames.includes(m.category) || catalogNames.length === 0)
    .map(toInventoryRow);

  const byCategory = categoryNames.map((category) => {
    const items = rows.filter((r) => r.category === category);
    return {
      category,
      label: category === "Fertilizer" ? "Fertilizers" : category,
      count: items.length,
      items,
      summary: getCategorySummary(items),
    };
  });

  const active = rows.filter((m) => m.status === "Active");
  const low = rows.filter((m) => m.stockStatus === "Low" || m.stockStatus === "Out");

  return {
    materials: rows,
    categories: byCategory,
    cards: {
      total: rows.length,
      active: active.length,
      low: low.length,
      stockValue: rows.reduce((s, r) => s + r.purchaseValue, 0),
    },
    customers: mockDb.customers,
  };
}

function soldQtyFor(materialId: string) {
  const fromSales = mockDb.sales
    .filter((s) => s.materialId === materialId)
    .reduce((sum, s) => sum + s.quantity, 0);
  const material = mockDb.materials.find((m) => m.id === materialId);
  return fromSales + (material?.recordedSoldStock ?? 0);
}

export function toInventoryRow(m: Material): MaterialInventoryRow {
  const soldStock = soldQtyFor(m.id);
  const actualStock = m.openingStock;
  const remainingStock = Math.max(0, actualStock - soldStock);
  const profitPerUnit = m.sellingPrice - m.purchasePrice;
  const purchaseValue = actualStock * m.purchasePrice;
  const sellingValue = remainingStock * m.sellingPrice;
  const totalProfit = soldStock * profitPerUnit;
  const stockStatus: MaterialInventoryRow["stockStatus"] =
    remainingStock === 0
      ? "Out"
      : remainingStock < m.minStock
        ? "Low"
        : "Healthy";

  return {
    ...m,
    stock: remainingStock,
    actualStock,
    soldStock,
    remainingStock,
    profitPerUnit,
    purchaseValue,
    sellingValue,
    totalProfit,
    stockStatus,
  };
}

export function getCategorySummary(rows: MaterialInventoryRow[]) {
  const soldStock = rows.reduce((s, r) => s + r.soldStock, 0);
  const remainingStock = rows.reduce((s, r) => s + r.remainingStock, 0);
  const actualStock = rows.reduce((s, r) => s + r.actualStock, 0);
  return {
    totalProducts: rows.length,
    currentStock: actualStock,
    actualStock,
    remainingStock,
    soldStock,
    purchaseValue: rows.reduce((s, r) => s + r.purchaseValue, 0),
    sellingValue: rows.reduce((s, r) => s + r.sellingValue, 0),
    totalProfit: rows.reduce((s, r) => s + r.totalProfit, 0),
  };
}

export function getMaterialDetail(materialId: string, now = new Date()) {
  const material = mockDb.materials.find((m) => m.id === materialId);
  if (!material) return null;

  const row = toInventoryRow(material);
  const sales = mockDb.sales
    .filter((s) => s.materialId === materialId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const customerMap = new Map(mockDb.customers.map((c) => [c.id, c.name]));
  const history = sales.map((s) => ({
    id: s.id,
    date: s.date,
    invoiceNumber: s.invoiceNumber,
    customerName: customerMap.get(s.customerId) ?? "Unknown",
    quantity: s.quantity,
    sellingPrice: s.sellingPrice,
    totalAmount: saleAmount(s),
    status: s.status,
    soldBy: s.createdBy,
  }));

  const today = startOfDay(now);
  const weekStart = daysAgo(6, now);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const todaySales = sales.filter((s) => isSameDay(new Date(s.date), today));
  const weekSales = sales.filter((s) => new Date(s.date) >= weekStart);
  const monthSales = sales.filter((s) => new Date(s.date) >= monthStart);

  const sumRevenue = (rows: Sale[]) =>
    rows.reduce((sum, s) => sum + saleAmount(s), 0);
  const sumQty = (rows: Sale[]) => rows.reduce((sum, s) => sum + s.quantity, 0);
  const sumProfit = (rows: Sale[]) =>
    rows.reduce((sum, s) => sum + saleProfit(s), 0);

  const totalRevenue = sumRevenue(sales);
  const totalProfit = sumProfit(sales);
  const totalQty = sumQty(sales);

  const dailyTrend = Array.from({ length: 14 }, (_, i) => {
    const day = daysAgo(13 - i, now);
    const dayRows = sales.filter((s) => isSameDay(new Date(s.date), day));
    return {
      label: day.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      revenue: sumRevenue(dayRows),
      quantity: sumQty(dayRows),
    };
  });

  const weeklyTrend = Array.from({ length: 4 }, (_, i) => {
    const end = daysAgo(i * 7, now);
    const start = daysAgo(i * 7 + 6, now);
    const rows = sales.filter((s) => {
      const t = new Date(s.date).getTime();
      return t <= end.getTime() && t >= start.getTime();
    });
    return {
      label: `W${4 - i}`,
      revenue: sumRevenue(rows),
      quantity: sumQty(rows),
    };
  }).reverse();

  const monthlyTrend = Array.from({ length: 3 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (2 - i), 1);
    const rows = sales.filter((s) => {
      const x = new Date(s.date);
      return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth();
    });
    return {
      label: d.toLocaleDateString("en-IN", { month: "short" }),
      revenue: sumRevenue(rows),
      quantity: sumQty(rows),
    };
  });

  return {
    material: row,
    history,
    summary: {
      todaysSales: sumRevenue(todaySales),
      todaysQty: sumQty(todaySales),
      weeklySales: sumRevenue(weekSales),
      monthlySales: sumRevenue(monthSales),
      totalQty,
      totalRevenue,
      totalProfit,
      avgSellingPrice: totalQty ? totalRevenue / totalQty : row.sellingPrice,
    },
    charts: {
      dailyTrend,
      weeklyTrend,
      monthlyTrend,
    },
  };
}

export function getCustomersModuleData() {
  const customers = mockDb.customers;
  const active = customers.filter((c) => c.status === "Active");
  const pending = customers.reduce((sum, c) => sum + c.pendingAmount, 0);
  const credit = customers.filter(
    (c) => c.pendingAmount > 0 || c.status === "Credit Hold",
  );
  return {
    customers,
    cards: {
      total: customers.length,
      active: active.length,
      pending,
      credit: credit.length,
    },
  };
}

export function getCustomerDetail(id: string) {
  const customer = mockDb.customers.find((c) => c.id === id);
  if (!customer) return null;

  // Single source of truth: Sales module records
  const sales = mockDb.sales
    .filter((s) => s.customerId === id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const purchases = sales.map((s) => {
    const material = mockDb.materials.find((m) => m.id === s.materialId);
    const amount = saleAmount(s);
    const gst = saleGst(s);
    const discount = saleDiscount(s);
    const total = saleTotal(s);
    return {
      saleId: s.id,
      invoiceNumber: s.invoiceNumber,
      purchaseDate: s.date,
      materialId: s.materialId,
      materialName: material?.name ?? "Unknown Material",
      category: material?.category ?? "—",
      brand: material?.brand ?? "—",
      quantity: s.quantity,
      unit: material?.unit ?? "pcs",
      purchasePrice: s.purchasePrice,
      sellingPrice: s.sellingPrice,
      gstPercent: s.gstPercent,
      gstAmount: gst,
      discount,
      taxableAmount: amount,
      totalAmount: total,
      paidAmount: s.paid,
      pendingAmount: s.pending,
      paymentStatus: s.status,
      salesExecutive: s.createdBy,
      invoiceStatus:
        s.status === "Paid" ? ("Completed" as const) : ("Open" as const),
      paymentMode: s.paymentMode ?? "Credit",
      remarks: s.remarks ?? "",
    };
  });

  const ledger = mockDb.ledger
    .filter((l) => l.customerId === id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const payments = ledger
    .filter((l) => l.type === "Payment")
    .map((l) => ({
      id: l.id,
      paymentDate: l.date,
      amount: l.credit,
      mode: l.paymentType ?? "Cash",
      transactionId: l.referenceNumber ?? l.id.toUpperCase(),
      collectedBy: l.createdBy,
      status: "Received" as const,
      description: l.description,
      saleId: l.saleId,
    }));

  const totalPurchases = purchases.reduce((s, p) => s + p.totalAmount, 0);
  const totalPaid = purchases.reduce((s, p) => s + p.paidAmount, 0);
  const pendingAmount = purchases.reduce((s, p) => s + p.pendingAmount, 0);
  const totalOrders = purchases.length;
  const lastPurchaseDate = purchases[0]?.purchaseDate ?? "";
  const averagePurchaseValue = totalOrders ? totalPurchases / totalOrders : 0;

  const customerSince =
    sales.length > 0
      ? [...sales].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
        )[0].date
      : customer.lastPaymentDate || new Date().toISOString();

  // Analytics — last 6 calendar months
  const now = new Date();
  const monthlyTrend = Array.from({ length: 6 }, (_, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
    const label = d.toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
    });
    const monthSales = sales.filter((s) => {
      const sd = new Date(s.date);
      return (
        sd.getFullYear() === d.getFullYear() && sd.getMonth() === d.getMonth()
      );
    });
    return {
      label,
      purchase: monthSales.reduce((sum, s) => sum + saleTotal(s), 0),
      paid: monthSales.reduce((sum, s) => sum + s.paid, 0),
      outstanding: monthSales.reduce((sum, s) => sum + s.pending, 0),
    };
  });

  const categoryMap = new Map<string, number>();
  for (const p of purchases) {
    categoryMap.set(
      p.category,
      (categoryMap.get(p.category) ?? 0) + p.totalAmount,
    );
  }
  const categoryWise = [...categoryMap.entries()].map(([name, value]) => ({
    name,
    value,
  }));

  const paymentStatus = [
    {
      name: "Paid",
      value: purchases.filter((p) => p.paymentStatus === "Paid").length,
      color: "#16A34A",
    },
    {
      name: "Partial",
      value: purchases.filter((p) => p.paymentStatus === "Partial").length,
      color: "#F59E0B",
    },
    {
      name: "Unpaid",
      value: purchases.filter((p) => p.paymentStatus === "Unpaid").length,
      color: "#DC2626",
    },
  ];

  return {
    customer: {
      ...customer,
      customerSince,
      // Keep aggregates in sync with sales
      totalPurchased: totalPurchases,
      paidAmount: totalPaid,
      pendingAmount,
    },
    sales,
    purchases,
    ledger,
    payments,
    cards: {
      totalPurchases,
      totalPaid,
      pendingAmount,
      totalOrders,
      lastPurchaseDate,
      averagePurchaseValue,
    },
    charts: {
      monthlyTrend,
      categoryWise,
      paymentStatus,
      outstandingTrend: monthlyTrend.map((m) => ({
        label: m.label,
        outstanding: m.outstanding,
      })),
    },
  };
}

export function getInvoiceDetail(saleId: string) {
  const sale = mockDb.sales.find((s) => s.id === saleId);
  if (!sale) return null;
  const customer = mockDb.customers.find((c) => c.id === sale.customerId);
  const material = mockDb.materials.find((m) => m.id === sale.materialId);
  if (!customer || !material) return null;

  // Same invoice number may group related lines in future; today 1:1
  const lines = mockDb.sales
    .filter((s) => s.invoiceNumber === sale.invoiceNumber)
    .map((s) => {
      const m = mockDb.materials.find((x) => x.id === s.materialId);
      return {
        saleId: s.id,
        materialName: m?.name ?? "—",
        category: m?.category ?? "—",
        brand: m?.brand ?? "—",
        quantity: s.quantity,
        unit: m?.unit ?? "pcs",
        unitPrice: s.sellingPrice,
        purchasePrice: s.purchasePrice,
        gstPercent: s.gstPercent,
        gstAmount: saleGst(s),
        discount: saleDiscount(s),
        lineTotal: saleTotal(s),
      };
    });

  const taxable = lines.reduce(
    (sum, l) => sum + l.quantity * l.unitPrice,
    0,
  );
  const gstTotal = lines.reduce((sum, l) => sum + l.gstAmount, 0);
  const discountTotal = lines.reduce((sum, l) => sum + l.discount, 0);
  const grandTotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  const invoiceSales = mockDb.sales.filter(
    (s) => s.invoiceNumber === sale.invoiceNumber,
  );
  const paid = invoiceSales.reduce((sum, s) => sum + s.paid, 0);
  const pending = invoiceSales.reduce((sum, s) => sum + s.pending, 0);

  return {
    invoiceNumber: sale.invoiceNumber,
    date: sale.date,
    status: sale.status,
    paymentMode: sale.paymentMode ?? "Credit",
    remarks: sale.remarks ?? "",
    salesExecutive: sale.createdBy,
    customer,
    lines,
    totals: {
      taxable,
      gstTotal,
      discountTotal,
      grandTotal,
      paid,
      pending,
    },
  };
}

export function getSalesModuleData(now = new Date()) {
  const today = startOfDay(now);
  const weekStart = daysAgo(6, now);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const sales = mockDb.sales;

  const todaySales = sales.filter((s) => isSameDay(new Date(s.date), today));
  const weekSales = sales.filter((s) => new Date(s.date) >= weekStart);
  const monthSales = sales.filter((s) => new Date(s.date) >= monthStart);

  const sumPaid = (rows: Sale[]) => rows.reduce((sum, s) => sum + s.paid, 0);
  const sumProfit = (rows: Sale[]) =>
    rows.reduce((sum, s) => sum + saleProfit(s), 0);

  return {
    sales,
    cards: {
      today: sumPaid(todaySales),
      weekly: sumPaid(weekSales),
      monthly: sumPaid(monthSales),
      revenue: sales.reduce((sum, s) => sum + saleAmount(s), 0),
      profit: sumProfit(sales),
      orders: sales.length,
    },
  };
}

export function getLedgerModuleData(now = new Date()) {
  const today = startOfDay(now);
  const receivable = mockDb.customers.reduce(
    (sum, c) => sum + c.pendingAmount,
    0,
  );
  // Prefer ledger Payment credits so later collections count for "today"
  const todaysCollection = mockDb.ledger
    .filter(
      (l) =>
        l.type === "Payment" &&
        l.credit > 0 &&
        isSameDay(new Date(l.date), today),
    )
    .reduce((sum, l) => sum + l.credit, 0);
  const overdue = mockDb.customers
    .filter((c) => c.pendingAmount > 50_000)
    .reduce((sum, c) => sum + c.pendingAmount, 0);

  const paymentChart = mockDb.customers.map((c) => ({
    name: c.name.split(" ")[0],
    paid: c.paidAmount,
    pending: c.pendingAmount,
  }));

  const ledger = [...mockDb.ledger].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  return {
    ledger,
    customers: mockDb.customers,
    cards: {
      receivable,
      todaysCollection,
      pending: receivable,
      overdue,
    },
    paymentChart,
  };
}

export function getPricingModuleData() {
  // Single source of truth: same materials inventory as Materials module
  const inventory = getMaterialsModuleData();
  return {
    categories: inventory.categories,
    cards: inventory.cards,
  };
}

export function getMaterialPriceDetail(materialId: string) {
  const material = mockDb.materials.find((m) => m.id === materialId);
  if (!material) return null;

  const row = toInventoryRow(material);
  const history = buildPriceHistoryForMaterial(material);
  const chart = history
    .slice()
    .reverse()
    .map((h) => ({
      label: new Date(h.changedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      purchase: h.newPurchase,
      selling: h.newSell,
    }));

  return { material: row, history, chart };
}

function buildPriceHistoryForMaterial(material: Material) {
  const real = mockDb.priceHistory
    .filter((p) => p.materialId === material.id)
    .sort(
      (a, b) =>
        new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
    );

  if (real.length >= 8) {
    return real.slice(0, 30).map((p) => ({
      ...p,
      difference: p.newSell - p.oldSell,
    }));
  }

  // Deterministic 30-day mock trail ending at current prices
  const rand = (() => {
    let s =
      material.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) * 9973;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  })();

  const trail: Array<{
    id: string;
    materialId: string;
    oldPurchase: number;
    newPurchase: number;
    oldSell: number;
    newSell: number;
    changedAt: string;
    updatedBy: string;
    reason: string;
    difference: number;
  }> = [];

  let purchase = material.purchasePrice;
  let sell = material.sellingPrice;
  const updaters = ["SVK Admin", "Ravi Kumar", "Suresh Babu", "Priya Sales"];

  for (let i = 0; i < 30; i++) {
    const day = daysAgo(i);
    const delta = Math.round((rand() * 8 - 3) * 100) / 100;
    const oldPurchase = Math.max(1, Math.round(purchase - delta));
    const oldSell = Math.max(1, Math.round(sell - delta * 1.2));
    const entry = {
      id: `ph-${material.id}-${i}`,
      materialId: material.id,
      oldPurchase,
      newPurchase: purchase,
      oldSell,
      newSell: sell,
      changedAt: new Date(
        day.getFullYear(),
        day.getMonth(),
        day.getDate(),
        9 + Math.floor(rand() * 8),
        Math.floor(rand() * 60),
      ).toISOString(),
      updatedBy: updaters[Math.floor(rand() * updaters.length)],
      reason: delta >= 0 ? "Market revision" : "Competitive adjustment",
      difference: sell - oldSell,
    };
    trail.push(entry);
    purchase = oldPurchase;
    sell = oldSell;
  }

  const merged = [...real.map((p) => ({ ...p, difference: p.newSell - p.oldSell })), ...trail];
  const seen = new Set<string>();
  return merged
    .sort(
      (a, b) =>
        new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime(),
    )
    .filter((h) => {
      const key = h.changedAt.slice(0, 10) + h.newSell;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 30);
}

export function getUsersModuleData() {
  return {
    users: mockDb.users,
    activities: mockDb.activities.filter((a) => a.type === "user" || a.type === "settings"),
    cards: {
      total: mockDb.users.length,
      active: mockDb.users.filter((u) => u.status === "Active").length,
      admins: mockDb.users.filter((u) =>
        u.role === "ADMIN" || u.role === "SUPER_ADMIN",
      ).length,
      sales: mockDb.users.filter((u) => u.role === "SALES_EXECUTIVE").length,
    },
  };
}

export function getStaffModuleData() {
  const staff = [...mockDb.staff].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const active = staff.filter((s) => s.status === "Active");
  const monthlyPayroll = active
    .filter((s) => s.workType === "Monthly")
    .reduce(
      (sum, s) => sum + Math.max(0, s.basicSalary + s.allowances - s.deductions),
      0,
    );
  const weeklyWages = active
    .filter((s) => s.workType === "Weekly")
    .reduce(
      (sum, s) => sum + Math.max(0, s.basicSalary + s.allowances - s.deductions),
      0,
    );

  return {
    staff,
    cards: {
      total: staff.length,
      active: active.length,
      onLeave: staff.filter((s) => s.status === "On Leave").length,
      monthlyPayroll,
      weeklyWages,
    },
  };
}

export function getSuppliersModuleData() {
  const suppliers = mockDb.suppliers;
  const active = suppliers.filter((s) => s.status === "Active");
  const pendingOrders = mockDb.supplierOrders.filter(
    (o) => o.status === "Ordered",
  );
  const receivedValue = mockDb.receivedStock.reduce(
    (sum, r) => sum + r.totalAmount,
    0,
  );

  const enrichedOrders = mockDb.supplierOrders.map((o) => {
    const supplier = suppliers.find((s) => s.id === o.supplierId);
    const material = mockDb.materials.find((m) => m.id === o.materialId);
    return {
      ...o,
      supplierName: supplier?.name ?? "—",
      materialName: material?.name ?? "—",
      materialUnit: material?.unit ?? "",
      materialCategory: material?.category ?? "—",
    };
  });

  const enrichedReceived = mockDb.receivedStock.map((r) => {
    const supplier = suppliers.find((s) => s.id === r.supplierId);
    const material = mockDb.materials.find((m) => m.id === r.materialId);
    const order = mockDb.supplierOrders.find((o) => o.id === r.orderId);
    return {
      ...r,
      supplierName: supplier?.name ?? "—",
      materialName: material?.name ?? "—",
      materialUnit: material?.unit ?? "",
      orderNumber: order?.orderNumber ?? "—",
    };
  });

  const supplierRows = suppliers.map((s) => {
    const linkedMaterials = mockDb.materials.filter(
      (m) => m.supplier === s.name,
    ).length;
    const orderCount = mockDb.supplierOrders.filter(
      (o) => o.supplierId === s.id,
    ).length;
    const totalOrdered = mockDb.supplierOrders
      .filter((o) => o.supplierId === s.id)
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return {
      ...s,
      materialsCount: linkedMaterials,
      orderCount,
      totalOrdered,
    };
  });

  return {
    suppliers: supplierRows,
    orders: enrichedOrders,
    received: enrichedReceived,
    materials: mockDb.materials
      .filter((m) => m.status === "Active")
      .map((m) => ({
        id: m.id,
        name: m.name,
        brand: m.brand,
        category: m.category,
        unit: m.unit,
        purchasePrice: m.purchasePrice,
        stock: m.stock,
        supplier: m.supplier,
      })),
    cards: {
      total: suppliers.length,
      active: active.length,
      pendingOrders: pendingOrders.length,
      receivedValue,
    },
  };
}

export function getReportsModuleData() {
  return {
    weekly: Array.from({ length: 7 }, (_, i) => {
      const day = daysAgo(6 - i);
      const label = day.toLocaleDateString("en-IN", { weekday: "short" });
      const revenue = mockDb.sales
        .filter((s) => isSameDay(new Date(s.date), day))
        .reduce((sum, s) => sum + s.paid, 0);
      const expenses = mockDb.sales
        .filter((s) => isSameDay(new Date(s.date), day))
        .reduce((sum, s) => sum + s.quantity * s.purchasePrice, 0);
      return { label, revenue, expenses };
    }),
    topCustomers: [...mockDb.customers]
      .sort((a, b) => b.totalPurchased - a.totalPurchased)
      .slice(0, 5)
      .map((c) => ({ name: c.name, value: c.totalPurchased })),
    topProducts: (() => {
      const map = new Map<string, number>();
      for (const s of mockDb.sales) {
        map.set(s.materialId, (map.get(s.materialId) ?? 0) + s.quantity);
      }
      return [...map.entries()]
        .map(([id, qty]) => ({
          name: mockDb.materials.find((m) => m.id === id)?.name ?? id,
          quantity: qty,
        }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 6);
    })(),
    collections: [
      {
        name: "Collected",
        value: mockDb.sales.reduce((s, x) => s + x.paid, 0),
        color: "#16A34A",
      },
      {
        name: "Pending",
        value: mockDb.sales.reduce((s, x) => s + x.pending, 0),
        color: "#F59E0B",
      },
    ],
  };
}
