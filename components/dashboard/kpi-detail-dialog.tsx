"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { KpiCardData } from "@/types/dashboard";
import type { DashboardAnalytics } from "@/services/dashboard-analytics.service";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";

type Props = {
  kpi: KpiCardData | null;
  analytics: DashboardAnalytics;
  open: boolean;
  onClose: () => void;
};

function fmt(value: number, format: KpiCardData["format"]) {
  return format === "currency"
    ? formatINR(value)
    : value.toLocaleString("en-IN");
}

function DetailRows({
  rows,
}: {
  rows: { label: string; value: string; muted?: boolean }[];
}) {
  return (
    <ul className="divide-y divide-border rounded-xl border border-border">
      {rows.map((row) => (
        <li
          key={row.label}
          className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
        >
          <span
            className={cn(
              "truncate",
              row.muted ? "text-muted-foreground" : "text-foreground",
            )}
          >
            {row.label}
          </span>
          <span className="shrink-0 font-medium tabular-nums">{row.value}</span>
        </li>
      ))}
    </ul>
  );
}

function KpiDetailBody({
  kpi,
  analytics,
}: {
  kpi: KpiCardData;
  analytics: DashboardAnalytics;
}) {
  const chartData = kpi.sparkline.map((v, i) => ({
    label: `D${i + 1}`,
    value: v,
  }));
  const up = kpi.changePercent >= 0;

  let detailTitle = "Breakdown";
  let rows: { label: string; value: string; muted?: boolean }[] = [];

  switch (kpi.id) {
    case "todays-revenue":
      detailTitle = "Recent invoices";
      rows = analytics.recentSales.slice(0, 6).map((s) => ({
        label: `${s.invoice} · ${s.customer}`,
        value: formatINR(s.paid),
      }));
      break;
    case "weekly-revenue":
      detailTitle = "Last 7 days";
      rows = analytics.weeklyRevenueChart.map((d) => ({
        label: d.label,
        value: formatINR(d.revenue),
      }));
      break;
    case "monthly-revenue":
      detailTitle = "Category sales";
      rows = analytics.categorySales
        .slice(0, 8)
        .map((c) => ({ label: c.name, value: formatINR(c.value) }));
      break;
    case "total-customers":
      detailTitle = "Top customers";
      rows = analytics.topCustomers.map((c) => ({
        label: c.name,
        value: formatINR(c.totalPurchase),
      }));
      break;
    case "pending-amount":
      detailTitle = "Pending collections";
      rows = analytics.pendingCollections.map((c) => ({
        label: c.name,
        value: formatINR(c.pending),
      }));
      break;
    case "total-sales":
      detailTitle = "Recent sales";
      rows = analytics.recentSales.slice(0, 8).map((s) => ({
        label: `${s.invoice} · ${s.items}`,
        value: formatINR(s.amount),
        muted: s.status !== "Paid",
      }));
      break;
    case "stock-value":
      detailTitle = "Stock status";
      rows = analytics.stockStatus.map((s) => ({
        label: s.name,
        value: String(s.value),
      }));
      break;
    case "todays-profit":
      detailTitle = "Revenue vs expenses (week)";
      rows = analytics.revenueVsExpenses.map((d) => ({
        label: d.label,
        value: formatINR(d.revenue - d.expenses),
      }));
      break;
    case "low-stock":
      detailTitle = "Low stock items";
      rows = analytics.lowStockTable.map((m) => ({
        label: `${m.name} (${m.brand})`,
        value: `${m.stock} ${m.unit}`,
        muted: true,
      }));
      break;
    case "total-products":
      detailTitle = "Top materials by qty sold";
      rows = analytics.topMaterials.map((m) => ({
        label: `${m.name} · ${m.category}`,
        value: String(m.quantity),
      }));
      break;
    default:
      detailTitle = "Trend points";
      rows = chartData.map((d) => ({
        label: d.label,
        value: fmt(d.value, kpi.format),
      }));
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <div className="text-[11px] font-medium text-muted-foreground">
            Current
          </div>
          <div className="mt-1 text-lg font-semibold tabular-nums">
            {fmt(kpi.value, kpi.format)}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <div className="text-[11px] font-medium text-muted-foreground">
            Prior
          </div>
          <div className="mt-1 text-lg font-semibold tabular-nums">
            {fmt(kpi.yesterdayValue, kpi.format)}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <div className="text-[11px] font-medium text-muted-foreground">
            Change
          </div>
          <div
            className={cn(
              "mt-1 text-lg font-semibold tabular-nums",
              up ? "text-success" : "text-danger",
            )}
          >
            {up ? "+" : ""}
            {kpi.changePercent.toFixed(1)}%
          </div>
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Trend
        </h4>
        <div className="h-36 rounded-xl border border-border bg-card p-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide domain={["auto", "auto"]} />
              <Tooltip
                formatter={(value) => [
                  fmt(Number(value), kpi.format),
                  kpi.label,
                ]}
              />
              <defs>
                <linearGradient id={`kpi-detail-${kpi.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F766E" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#0F766E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0F766E"
                strokeWidth={2}
                fill={`url(#kpi-detail-${kpi.id})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {detailTitle}
        </h4>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No detail rows available.</p>
        ) : (
          <DetailRows rows={rows} />
        )}
      </div>
    </div>
  );
}

export function KpiDetailDialog({ kpi, analytics, open, onClose }: Props) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{kpi?.label ?? "KPI details"}</DialogTitle>
          <DialogDescription>
            Detailed breakdown for this dashboard metric.
          </DialogDescription>
        </DialogHeader>
        {kpi ? <KpiDetailBody kpi={kpi} analytics={analytics} /> : null}
      </DialogContent>
    </Dialog>
  );
}
