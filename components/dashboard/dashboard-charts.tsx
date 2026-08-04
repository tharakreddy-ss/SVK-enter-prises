"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion } from "framer-motion";
import type { DashboardAnalytics } from "@/services/dashboard-analytics.service";
import { formatCompact, formatINR } from "@/lib/mock-db/utils";

const COLORS = ["#0F766E", "#16A34A", "#F59E0B", "#DC2626", "#0369A1", "#7C3AED", "#DB2777", "#64748B"];

function ChartCard({
  title,
  children,
  delay = 0,
}: {
  title: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-primary/30 hover:shadow-[var(--shadow-lift)]"
    >
      <h3 className="mb-4 text-sm font-semibold tracking-tight">{title}</h3>
      <div className="h-64 w-full">{children}</div>
    </motion.div>
  );
}

type Props = {
  data: DashboardAnalytics;
};

export function DashboardCharts({ data }: Props) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartCard title="Weekly Revenue" delay={0.05}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.weeklyRevenueChart}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => formatCompact(v)} tick={{ fontSize: 11 }} />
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

      <ChartCard title="Monthly Revenue" delay={0.08}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.monthlyRevenueChart}>
            <defs>
              <linearGradient id="monthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F766E" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#0F766E" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={4} />
            <YAxis tickFormatter={(v) => formatCompact(v)} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => formatINR(Number(v))} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#0F766E"
              fill="url(#monthFill)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Top Selling Materials" delay={0.1}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.topMaterials} layout="vertical" margin={{ left: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="quantity" fill="#0F766E" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Payment Collection" delay={0.12}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.paymentCollection}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={90}
              paddingAngle={3}
            >
              {data.paymentCollection.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => formatINR(Number(v))} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Category Sales" delay={0.14}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.categorySales}
              dataKey="value"
              nameKey="name"
              outerRadius={95}
            >
              {data.categorySales.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v) => formatINR(Number(v))} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Revenue vs Expenses" delay={0.16}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.revenueVsExpenses}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => formatCompact(v)} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => formatINR(Number(v))} />
            <Legend />
            <Bar dataKey="revenue" fill="#0F766E" radius={[6, 6, 0, 0]} />
            <Bar dataKey="expenses" fill="#F59E0B" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Pending Collections" delay={0.18}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.pendingCollections}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => formatCompact(v)} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => formatINR(Number(v))} />
            <Legend />
            <Bar dataKey="paid" stackId="a" fill="#16A34A" />
            <Bar dataKey="pending" stackId="a" fill="#DC2626" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Stock Status" delay={0.2}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            innerRadius="30%"
            outerRadius="95%"
            data={data.stockStatus}
            startAngle={90}
            endAngle={-270}
          >
            <RadialBar dataKey="value" background cornerRadius={8} />
            <Legend />
            <Tooltip />
          </RadialBarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
