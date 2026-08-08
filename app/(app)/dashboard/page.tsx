"use client";

import { getDashboardAnalytics } from "@/services/dashboard-analytics.service";
import { ModuleHeader } from "@/components/layout/module-header";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { RecentSalesTable } from "@/components/dashboard/recent-sales-table";
import { LowStockTable } from "@/components/dashboard/low-stock-table";
import { TopCustomers } from "@/components/dashboard/top-customers";
import { RecentActivities } from "@/components/dashboard/recent-activities";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { DashboardPrintActions } from "@/components/print/dashboard-print-actions";

export default function DashboardPage() {
  const data = getDashboardAnalytics();

  return (
    <main className="module-page">
      <ModuleHeader
        title="Admin Dashboard"
        description="Trading overview for sales, stock, collections, and day-to-day operations."
        breadcrumbs={[{ label: "Admin" }, { label: "Dashboard" }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-border bg-card/80 px-3 py-2 text-xs text-muted-foreground shadow-sm">
              Top customer:{" "}
              <span className="font-semibold text-foreground">
                {data.highlights.topCustomer}
              </span>{" "}
              · Top material:{" "}
              <span className="font-semibold text-foreground">
                {data.highlights.topMaterial}
              </span>
            </div>
            <DashboardPrintActions data={data} />
          </div>
        }
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {data.kpis.map((kpi, index) => (
          <KpiCard key={kpi.id} data={kpi} index={index} />
        ))}
      </section>

      <section className="mb-6">
        <h2 className="module-panel-title mb-3">Quick Actions</h2>
        <QuickActions />
      </section>

      <section className="mb-6">
        <DashboardCharts data={data} />
      </section>

      <section className="mb-6">
        <RecentSalesTable rows={data.recentSales} />
      </section>

      <section className="mb-6 grid gap-4 xl:grid-cols-3">
        <TopCustomers customers={data.topCustomers} />
        <LowStockTable rows={data.lowStockTable} />
        <RecentActivities activities={data.activities} />
      </section>
    </main>
  );
}
