"use client";

import { PrintActions } from "@/components/print/print-actions";
import { formatINR } from "@/lib/mock-db/utils";
import type { DashboardAnalytics } from "@/services/dashboard-analytics.service";

type Props = {
  data: DashboardAnalytics;
};

function formatKpi(value: number, format?: string) {
  if (format === "currency") return formatINR(value);
  return String(value);
}

export function DashboardPrintActions({ data }: Props) {
  const kpiRows = data.kpis.map((k) => ({
    metric: k.label,
    value: formatKpi(k.value, k.format),
    change: `${k.changePercent >= 0 ? "+" : ""}${k.changePercent.toFixed(1)}%`,
  }));

  const salesRows = data.recentSales.map((s) => ({
    invoice: s.invoice,
    customer: s.customer,
    material: s.items,
    amount: formatINR(s.amount),
    status: s.status,
  }));

  return (
    <PrintActions
      document={{
        title: "Dashboard Report",
        subtitle: "Operations overview",
        summary: data.kpis.slice(0, 6).map((k) => ({
          label: k.label,
          value: formatKpi(k.value, k.format),
        })),
        sections: [
          {
            title: "KPI Snapshot",
            columns: [
              { key: "metric", header: "Metric" },
              { key: "value", header: "Value", align: "right" },
              { key: "change", header: "Change" },
            ],
            rows: kpiRows,
          },
          {
            title: "Recent Sales",
            columns: [
              { key: "invoice", header: "Invoice" },
              { key: "customer", header: "Customer" },
              { key: "material", header: "Material" },
              { key: "amount", header: "Amount", align: "right" },
              { key: "status", header: "Status" },
            ],
            rows: salesRows,
          },
        ],
      }}
    />
  );
}
