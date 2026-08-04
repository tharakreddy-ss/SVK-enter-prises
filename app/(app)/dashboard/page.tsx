import { getDashboardAnalytics } from "@/services/dashboard-analytics.service";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { RecentSalesTable } from "@/components/dashboard/recent-sales-table";
import { LowStockTable } from "@/components/dashboard/low-stock-table";
import { TopCustomers } from "@/components/dashboard/top-customers";
import { RecentActivities } from "@/components/dashboard/recent-activities";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RightInsightPanel } from "@/components/dashboard/right-insight-panel";
import { DashboardPrintActions } from "@/components/print/dashboard-print-actions";

export default function DashboardPage() {
  const data = getDashboardAnalytics();

  return (
    <>
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Operations Dashboard
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Live trading overview calculated from mock sales, stock, and
              collections — ready to swap to PostgreSQL.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="glass rounded-xl px-4 py-2 text-xs text-muted-foreground">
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
        </div>

        <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {data.kpis.map((kpi, index) => (
            <KpiCard key={kpi.id} data={kpi} index={index} />
          ))}
        </section>

        <section className="mb-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Quick Actions
          </h2>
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
      <RightInsightPanel data={data} />
    </>
  );
}
