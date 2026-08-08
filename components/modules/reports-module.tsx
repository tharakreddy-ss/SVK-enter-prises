"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion } from "framer-motion";
import {
  TrendingDown,
  TrendingUp,
  Users,
  Package,
  Wallet,
} from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { PrintActions } from "@/components/print/print-actions";
import { formatCompact, formatINR } from "@/lib/mock-db/utils";

type ReportsModuleData = {
  weekly: { label: string; revenue: number; expenses: number }[];
  topCustomers: { name: string; value: number }[];
  topProducts: { name: string; quantity: number }[];
  collections: { name: string; value: number; color: string }[];
};

type Props = {
  data: ReportsModuleData;
  /** Prefix for portal links, e.g. `/super-admin` */
  basePath?: string;
};

function ChartCard({
  title,
  children,
  delay = 0,
  className,
}: {
  title: string;
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className={`card-3d card-3d-static p-4 transition-[box-shadow,border-color] duration-250 hover:border-primary/30 hover:shadow-[var(--shadow-lift)] ${className ?? ""}`}
    >
      <h3 className="mb-4 text-sm font-semibold tracking-tight">{title}</h3>
      <div className="h-64 w-full">{children}</div>
    </motion.div>
  );
}

export function ReportsModule({ data, basePath = "" }: Props) {
  const home = basePath ? `${basePath}/dashboard` : "/dashboard";
  const totals = useMemo(() => {
    const weeklyRevenue = data.weekly.reduce((s, d) => s + d.revenue, 0);
    const weeklyExpenses = data.weekly.reduce((s, d) => s + d.expenses, 0);
    const topCustomerTotal = data.topCustomers.reduce((s, c) => s + c.value, 0);
    const topProductQty = data.topProducts.reduce((s, p) => s + p.quantity, 0);
    const collected =
      data.collections.find((c) => c.name === "Collected")?.value ?? 0;
    const pending =
      data.collections.find((c) => c.name === "Pending")?.value ?? 0;
    return {
      weeklyRevenue,
      weeklyExpenses,
      netProfit: weeklyRevenue - weeklyExpenses,
      topCustomerTotal,
      topProductQty,
      collected,
      pending,
    };
  }, [data]);

  return (
    <div className="module-page">
      <ModuleHeader
        title="Reports"
        description="Revenue analytics, customer performance, and collection insights."
        breadcrumbs={[
          { label: "Home", href: home },
          { label: "Reports" },
        ]}
        actions={
          <PrintActions
            document={{
              title: "Reports",
              subtitle: "Revenue, customers, and collections",
              summary: [
                {
                  label: "Weekly Revenue",
                  value: formatINR(totals.weeklyRevenue),
                },
                {
                  label: "Weekly Expenses",
                  value: formatINR(totals.weeklyExpenses),
                },
                { label: "Net", value: formatINR(totals.netProfit) },
                { label: "Collected", value: formatINR(totals.collected) },
                { label: "Pending", value: formatINR(totals.pending) },
              ],
              sections: [
                {
                  title: "Weekly Trend",
                  columns: [
                    { key: "label", header: "Period" },
                    { key: "revenue", header: "Revenue", align: "right" },
                    { key: "expenses", header: "Expenses", align: "right" },
                  ],
                  rows: data.weekly.map((w) => ({
                    label: w.label,
                    revenue: formatINR(w.revenue),
                    expenses: formatINR(w.expenses),
                  })),
                },
                {
                  title: "Top Customers",
                  columns: [
                    { key: "name", header: "Customer" },
                    { key: "value", header: "Value", align: "right" },
                  ],
                  rows: data.topCustomers.map((c) => ({
                    name: c.name,
                    value: formatINR(c.value),
                  })),
                },
              ],
            }}
          />
        }
      />

      <section className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Weekly Revenue"
          value={formatINR(totals.weeklyRevenue)}
          hint="Last 7 days collected"
          icon={TrendingUp}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Weekly Expenses"
          value={formatINR(totals.weeklyExpenses)}
          hint="Purchase cost basis"
          icon={TrendingDown}
          tone="warning"
          index={1}
        />
        <SummaryCard
          label="Net Profit (Week)"
          value={formatINR(totals.netProfit)}
          hint="Revenue minus expenses"
          icon={Wallet}
          tone={totals.netProfit >= 0 ? "success" : "danger"}
          index={2}
        />
        <SummaryCard
          label="Top Customers Value"
          value={formatINR(totals.topCustomerTotal)}
          hint={`${data.topCustomers.length} leading accounts`}
          icon={Users}
          tone="neutral"
          index={3}
        />
      </section>

      <section className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Units Sold (Top Products)"
          value={totals.topProductQty.toLocaleString("en-IN")}
          hint={`Top ${data.topProducts.length} SKUs`}
          icon={Package}
          tone="primary"
          index={4}
        />
        <SummaryCard
          label="Collected"
          value={formatINR(totals.collected)}
          hint="All-time payments"
          icon={Wallet}
          tone="success"
          index={5}
        />
        <SummaryCard
          label="Pending Collections"
          value={formatINR(totals.pending)}
          hint="Outstanding on invoices"
          icon={TrendingDown}
          tone="danger"
          index={6}
        />
        <SummaryCard
          label="Collection Rate"
          value={`${totals.collected + totals.pending > 0 ? Math.round((totals.collected / (totals.collected + totals.pending)) * 100) : 0}%`}
          hint="Collected vs total billed"
          icon={TrendingUp}
          tone="success"
          index={7}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <ChartCard title="Weekly Revenue" delay={0.05}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.weekly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis
                tickFormatter={(v) => formatCompact(v)}
                tick={{ fontSize: 11 }}
              />
              <Tooltip formatter={(v) => formatINR(Number(v))} />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#0F766E"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Revenue vs Expenses" delay={0.08}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.weekly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis
                tickFormatter={(v) => formatCompact(v)}
                tick={{ fontSize: 11 }}
              />
              <Tooltip formatter={(v) => formatINR(Number(v))} />
              <Legend />
              <Bar dataKey="revenue" fill="#0F766E" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expenses" fill="#F59E0B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top Customers" delay={0.1}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.topCustomers}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10 }}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={60}
              />
              <YAxis
                tickFormatter={(v) => formatCompact(v)}
                tick={{ fontSize: 11 }}
              />
              <Tooltip formatter={(v) => formatINR(Number(v))} />
              <Bar dataKey="value" fill="#0F766E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top Products" delay={0.12}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.topProducts}
              layout="vertical"
              margin={{ left: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                tick={{ fontSize: 10 }}
              />
              <Tooltip />
              <Bar dataKey="quantity" fill="#0369A1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Payment Collections"
          delay={0.14}
          className="xl:col-span-2"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.collections}
                dataKey="value"
                nameKey="name"
                innerRadius={70}
                outerRadius={105}
                paddingAngle={3}
              >
                {data.collections.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => formatINR(Number(v))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>
    </div>
  );
}
