import { mockDb } from "@/lib/mock-db";
import { staffNetPay } from "@/lib/mock-api/staff";
import {
  inclusiveDays,
  isDateInRange,
  resolvePeriodRange,
  type FinancePeriodSelection,
} from "@/lib/finance/period";
import {
  saleTotal,
  saleAmount,
  saleGst,
  saleDiscount,
} from "@/services/modules.service";

export type FinanceSection = "revenue" | "expenses" | "profit-loss";

export type FinanceLine = {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  meta?: string;
};

export function getFinanceData(selection: FinancePeriodSelection) {
  const range = resolvePeriodRange(selection);
  const { start, end, label } = range;
  const days = inclusiveDays(start, end);

  const customerMap = new Map(mockDb.customers.map((c) => [c.id, c.name]));
  const materialMap = new Map(mockDb.materials.map((m) => [m.id, m.name]));
  const supplierMap = new Map(mockDb.suppliers.map((s) => [s.id, s.name]));

  const salesInRange = mockDb.sales.filter((s) =>
    isDateInRange(s.date, start, end),
  );

  const revenueLines: FinanceLine[] = salesInRange
    .map((s) => ({
      id: s.id,
      date: s.date,
      category: "Sales",
      description: `${s.invoiceNumber} · ${materialMap.get(s.materialId) ?? "Material"}`,
      amount: saleTotal(s),
      meta: `${customerMap.get(s.customerId) ?? "Customer"} · Qty ${s.quantity} · Paid ${s.paid.toFixed(0)} · ${s.status}`,
    }))
    .sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

  const revenueTotal = revenueLines.reduce((sum, l) => sum + l.amount, 0);
  const revenueTaxable = salesInRange.reduce((sum, s) => sum + saleAmount(s), 0);
  const revenueGst = salesInRange.reduce((sum, s) => sum + saleGst(s), 0);
  const revenueDiscount = salesInRange.reduce(
    (sum, s) => sum + saleDiscount(s),
    0,
  );
  const revenueCollected = salesInRange.reduce((sum, s) => sum + s.paid, 0);

  const supplierOrders = mockDb.supplierOrders.filter(
    (o) =>
      o.status !== "Cancelled" && isDateInRange(o.orderedAt, start, end),
  );

  const supplierLines: FinanceLine[] = supplierOrders
    .map((o) => ({
      id: o.id,
      date: o.orderedAt,
      category: "Supplier orders",
      description: `${o.orderNumber} · ${materialMap.get(o.materialId) ?? "Material"}`,
      amount: o.totalAmount,
      meta: `${supplierMap.get(o.supplierId) ?? "Supplier"} · Qty ${o.quantity} · ${o.status}`,
    }))
    .sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

  const supplierTotal = supplierLines.reduce((sum, l) => sum + l.amount, 0);

  // Accrue staff salary into the selected period by work type (Active / On Leave)
  const staffForPayroll = mockDb.staff.filter(
    (s) => s.status === "Active" || s.status === "On Leave",
  );

  const staffLines: FinanceLine[] = staffForPayroll
    .map((s) => {
      const net = staffNetPay(s);
      let amount = 0;
      let basis = "";
      switch (s.workType) {
        case "Monthly":
          amount = net * (days / 30);
          basis = `${days}/30 of monthly`;
          break;
        case "Weekly":
          amount = net * (days / 7);
          basis = `${days}/7 of weekly`;
          break;
        case "Daily":
          amount = net * days;
          basis = `${days} day(s)`;
          break;
        case "Hourly":
          amount = net * days * 8;
          basis = `${days}×8 hrs`;
          break;
      }
      amount = Math.round(amount * 100) / 100;
      return {
        id: `staff-${s.id}`,
        date: s.lastPaidDate || s.joinDate,
        category: "Staff salary",
        description: `${s.name} · ${s.role}`,
        amount,
        meta: `${s.workType} · ${basis} · Net rate ${net.toFixed(0)}`,
      };
    })
    .filter((l) => l.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const staffTotal = staffLines.reduce((sum, l) => sum + l.amount, 0);
  const expensesTotal = supplierTotal + staffTotal;
  const profitLoss = revenueTotal - expensesTotal;

  return {
    period: {
      kind: selection.kind,
      value: selection.value,
      label,
      start: start.toISOString(),
      end: end.toISOString(),
      days,
    },
    cards: {
      revenue: revenueTotal,
      expenses: expensesTotal,
      staffExpense: staffTotal,
      supplierExpense: supplierTotal,
      profitLoss,
      result: profitLoss >= 0 ? ("Profit" as const) : ("Loss" as const),
      revenueCollected,
      revenueTaxable,
      revenueGst,
      revenueDiscount,
      salesCount: salesInRange.length,
      supplierOrderCount: supplierOrders.length,
      staffCount: staffLines.length,
    },
    revenueLines,
    expenseLines: [...supplierLines, ...staffLines].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    ),
    supplierLines,
    staffLines,
  };
}

export type FinanceData = ReturnType<typeof getFinanceData>;
