import { mockDb } from "@/lib/mock-db";
import {
  daysAgo,
  formatINR,
  isSameDay,
  percentChange,
  startOfDay,
} from "@/lib/mock-db/utils";
import type { KpiCardData, Sale } from "@/types/dashboard";

function saleAmount(s: Sale) {
  return s.quantity * s.sellingPrice;
}

function saleCost(s: Sale) {
  return s.quantity * s.purchasePrice;
}

function saleProfit(s: Sale) {
  return saleAmount(s) - saleCost(s);
}

function inRange(dateIso: string, from: Date, to: Date) {
  const t = new Date(dateIso).getTime();
  return t >= from.getTime() && t <= to.getTime();
}

function dailyPaidSeries(days: number): number[] {
  const series: number[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = daysAgo(i);
    const paid = mockDb.sales
      .filter((s) => isSameDay(new Date(s.date), day))
      .reduce((sum, s) => sum + s.paid, 0);
    series.push(paid);
  }
  return series;
}

export function getDashboardAnalytics(now = new Date()) {
  const today = startOfDay(now);
  const yesterday = daysAgo(1, now);
  const weekStart = daysAgo(6, now);
  const prevWeekStart = daysAgo(13, now);
  const prevWeekEnd = daysAgo(7, now);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const todaySales = mockDb.sales.filter((s) =>
    isSameDay(new Date(s.date), today),
  );
  const yesterdaySales = mockDb.sales.filter((s) =>
    isSameDay(new Date(s.date), yesterday),
  );
  const weekSales = mockDb.sales.filter((s) =>
    inRange(s.date, weekStart, now),
  );
  const prevWeekSales = mockDb.sales.filter((s) =>
    inRange(s.date, prevWeekStart, prevWeekEnd),
  );
  const monthSales = mockDb.sales.filter((s) =>
    inRange(s.date, monthStart, now),
  );
  const prevMonthSales = mockDb.sales.filter((s) =>
    inRange(s.date, prevMonthStart, prevMonthEnd),
  );

  const todaysRevenue = todaySales.reduce((sum, s) => sum + s.paid, 0);
  const yesterdaysRevenue = yesterdaySales.reduce((sum, s) => sum + s.paid, 0);
  const weeklyRevenue = weekSales.reduce((sum, s) => sum + s.paid, 0);
  const prevWeeklyRevenue = prevWeekSales.reduce((sum, s) => sum + s.paid, 0);
  const monthlyRevenue = monthSales.reduce((sum, s) => sum + s.paid, 0);
  const prevMonthlyRevenue = prevMonthSales.reduce((sum, s) => sum + s.paid, 0);

  const totalCustomers = mockDb.customers.length;
  const pendingAmount = mockDb.sales.reduce((sum, s) => sum + s.pending, 0);
  const prevPending = mockDb.sales
    .filter((s) => new Date(s.date) < yesterday)
    .reduce((sum, s) => sum + s.pending, 0);

  const totalSalesCount = mockDb.sales.length;
  const prevSalesCount = mockDb.sales.filter(
    (s) => new Date(s.date) < daysAgo(15, now),
  ).length;

  const stockValue = mockDb.materials.reduce(
    (sum, m) => sum + m.stock * m.purchasePrice,
    0,
  );
  const todaysProfit = todaySales.reduce((sum, s) => sum + saleProfit(s), 0);
  const yesterdaysProfit = yesterdaySales.reduce(
    (sum, s) => sum + saleProfit(s),
    0,
  );

  const lowStockItems = mockDb.materials.filter((m) => m.stock < m.minStock);
  const totalProducts = mockDb.materials.length;

  const spark7 = dailyPaidSeries(7);
  const spark14 = dailyPaidSeries(14);

  const kpis: KpiCardData[] = [
    {
      id: "todays-revenue",
      label: "Today's Revenue",
      value: todaysRevenue,
      format: "currency",
      yesterdayValue: yesterdaysRevenue,
      changePercent: percentChange(todaysRevenue, yesterdaysRevenue),
      sparkline: spark7,
      icon: "indian-rupee",
      tone: "primary",
    },
    {
      id: "weekly-revenue",
      label: "Weekly Revenue",
      value: weeklyRevenue,
      format: "currency",
      yesterdayValue: prevWeeklyRevenue,
      changePercent: percentChange(weeklyRevenue, prevWeeklyRevenue),
      sparkline: spark7,
      icon: "trending-up",
      tone: "success",
    },
    {
      id: "monthly-revenue",
      label: "Monthly Revenue",
      value: monthlyRevenue,
      format: "currency",
      yesterdayValue: prevMonthlyRevenue,
      changePercent: percentChange(monthlyRevenue, prevMonthlyRevenue),
      sparkline: spark14,
      icon: "calendar",
      tone: "primary",
    },
    {
      id: "total-customers",
      label: "Total Customers",
      value: totalCustomers,
      format: "number",
      yesterdayValue: totalCustomers - 1,
      changePercent: percentChange(totalCustomers, totalCustomers - 1),
      sparkline: [7, 7, 8, 8, 9, 9, 10],
      icon: "users",
      tone: "neutral",
    },
    {
      id: "pending-amount",
      label: "Pending Amount",
      value: pendingAmount,
      format: "currency",
      yesterdayValue: prevPending || pendingAmount * 0.92,
      changePercent: percentChange(
        pendingAmount,
        prevPending || pendingAmount * 0.92,
      ),
      sparkline: spark7.map((v) => Math.round(v * 0.35)),
      icon: "clock",
      tone: "warning",
    },
    {
      id: "total-sales",
      label: "Total Sales",
      value: totalSalesCount,
      format: "number",
      yesterdayValue: prevSalesCount,
      changePercent: percentChange(totalSalesCount, prevSalesCount || 1),
      sparkline: spark14.map((_, i) => Math.round(8 + i * 0.4)),
      icon: "shopping-cart",
      tone: "success",
    },
    {
      id: "stock-value",
      label: "Stock Value",
      value: stockValue,
      format: "currency",
      yesterdayValue: stockValue * 0.97,
      changePercent: percentChange(stockValue, stockValue * 0.97),
      sparkline: spark7.map((v) => Math.round(stockValue / 30 + v * 0.1)),
      icon: "warehouse",
      tone: "primary",
    },
    {
      id: "todays-profit",
      label: "Today's Profit",
      value: todaysProfit,
      format: "currency",
      yesterdayValue: yesterdaysProfit,
      changePercent: percentChange(todaysProfit, yesterdaysProfit),
      sparkline: spark7.map((v) => Math.round(v * 0.18)),
      icon: "badge-percent",
      tone: "success",
    },
    {
      id: "low-stock",
      label: "Low Stock Items",
      value: lowStockItems.length,
      format: "number",
      yesterdayValue: Math.max(0, lowStockItems.length - 1),
      changePercent: percentChange(
        lowStockItems.length,
        Math.max(1, lowStockItems.length - 1),
      ),
      sparkline: [3, 4, 4, 5, 5, 6, lowStockItems.length],
      icon: "alert-triangle",
      tone: "danger",
    },
    {
      id: "total-products",
      label: "Total Products",
      value: totalProducts,
      format: "number",
      yesterdayValue: totalProducts,
      changePercent: 0,
      sparkline: Array(7).fill(totalProducts) as number[],
      icon: "package",
      tone: "neutral",
    },
  ];

  const weeklyRevenueChart = Array.from({ length: 7 }, (_, i) => {
    const day = daysAgo(6 - i, now);
    const label = day.toLocaleDateString("en-IN", { weekday: "short" });
    const revenue = mockDb.sales
      .filter((s) => isSameDay(new Date(s.date), day))
      .reduce((sum, s) => sum + s.paid, 0);
    return { label, revenue };
  });

  const monthlyRevenueChart = Array.from({ length: 30 }, (_, i) => {
    const day = daysAgo(29 - i, now);
    const label = `${day.getDate()}`;
    const revenue = mockDb.sales
      .filter((s) => isSameDay(new Date(s.date), day))
      .reduce((sum, s) => sum + s.paid, 0);
    return { label, revenue };
  });

  const materialQty = new Map<string, number>();
  for (const s of mockDb.sales) {
    materialQty.set(
      s.materialId,
      (materialQty.get(s.materialId) ?? 0) + s.quantity,
    );
  }
  const topMaterials = [...materialQty.entries()]
    .map(([id, qty]) => {
      const m = mockDb.materials.find((x) => x.id === id)!;
      return { name: m.name, quantity: qty, category: m.category };
    })
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 8);

  const paidTotal = mockDb.sales.reduce((sum, s) => sum + s.paid, 0);
  const pendingTotal = mockDb.sales.reduce((sum, s) => sum + s.pending, 0);
  const paymentCollection = [
    { name: "Collected", value: paidTotal, color: "#16A34A" },
    { name: "Pending", value: pendingTotal, color: "#F59E0B" },
  ];

  const categoryMap = new Map<string, number>();
  for (const s of mockDb.sales) {
    const m = mockDb.materials.find((x) => x.id === s.materialId)!;
    categoryMap.set(
      m.category,
      (categoryMap.get(m.category) ?? 0) + saleAmount(s),
    );
  }
  const categorySales = [...categoryMap.entries()].map(([name, value]) => ({
    name,
    value,
  }));

  const revenueVsExpenses = weeklyRevenueChart.map((row) => {
    const dayIndex = weeklyRevenueChart.indexOf(row);
    const day = daysAgo(6 - dayIndex, now);
    const daySales = mockDb.sales.filter((s) =>
      isSameDay(new Date(s.date), day),
    );
    return {
      label: row.label,
      revenue: daySales.reduce((sum, s) => sum + saleAmount(s), 0),
      expenses: daySales.reduce((sum, s) => sum + saleCost(s), 0),
    };
  });

  const pendingCollections = mockDb.customers
    .map((c) => ({
      name: c.name.split(" ")[0],
      pending: c.pendingAmount,
      paid: c.paidAmount,
    }))
    .sort((a, b) => b.pending - a.pending)
    .slice(0, 6);

  const inStock = mockDb.materials.filter((m) => m.stock >= m.minStock).length;
  const low = lowStockItems.length;
  const stockStatus = [
    { name: "Healthy", value: inStock, fill: "#16A34A" },
    { name: "Low", value: low, fill: "#DC2626" },
  ];

  const recentSales = mockDb.sales.slice(0, 10).map((s) => {
    const customer = mockDb.customers.find((c) => c.id === s.customerId)!;
    const material = mockDb.materials.find((m) => m.id === s.materialId)!;
    const amount = saleAmount(s);
    return {
      id: s.id,
      invoice: s.invoiceNumber,
      customer: customer.name,
      items: material.name,
      amount,
      paid: s.paid,
      pending: s.pending,
      status: s.pending === 0 ? "Paid" : s.paid === 0 ? "Unpaid" : "Partial",
      date: s.date,
    };
  });

  const lowStockTable = lowStockItems.map((m) => ({
    id: m.id,
    name: m.name,
    brand: m.brand,
    stock: m.stock,
    minStock: m.minStock,
    unit: m.unit,
    status: m.stock === 0 ? "Out of stock" : "Low",
  }));

  const topCustomers = [...mockDb.customers]
    .sort((a, b) => b.totalPurchased - a.totalPurchased)
    .slice(0, 5)
    .map((c) => {
      const lastOrder = mockDb.sales.find((s) => s.customerId === c.id)?.date;
      return {
        id: c.id,
        name: c.name,
        totalPurchase: c.totalPurchased,
        pending: c.pendingAmount,
        lastOrder: lastOrder ?? "",
        avatarColor: c.avatarColor,
        initials: c.name
          .split(" ")
          .slice(0, 2)
          .map((w) => w[0])
          .join(""),
      };
    });

  const topCustomer = topCustomers[0];
  const topMaterial = topMaterials[0];

  return {
    kpis,
    weeklyRevenueChart,
    monthlyRevenueChart,
    topMaterials,
    paymentCollection,
    categorySales,
    revenueVsExpenses,
    pendingCollections,
    stockStatus,
    recentSales,
    lowStockTable,
    topCustomers,
    activities: mockDb.activities,
    notifications: mockDb.notifications,
    highlights: {
      topCustomer: topCustomer?.name ?? "—",
      topCustomerAmount: formatINR(topCustomer?.totalPurchase ?? 0),
      topMaterial: topMaterial?.name ?? "—",
      topMaterialQty: topMaterial?.quantity ?? 0,
    },
    pendingPayments: mockDb.customers
      .filter((c) => c.pendingAmount > 0)
      .sort((a, b) => b.pendingAmount - a.pendingAmount)
      .slice(0, 5),
    todaysTasks: [
      "Collect pending from Srinivasa Constructions",
      "Reorder ACC Cement and JSW Cement",
      "Update fertilizer prices",
      "Review today's invoices",
    ],
  };
}

export type DashboardAnalytics = ReturnType<typeof getDashboardAnalytics>;
