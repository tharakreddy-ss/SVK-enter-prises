"use client";

import { motion } from "framer-motion";
import {
  IndianRupee,
  TrendingUp,
  Calendar,
  Users,
  Clock,
  ShoppingCart,
  Warehouse,
  BadgePercent,
  AlertTriangle,
  Package,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
} from "recharts";
import type { KpiCardData } from "@/types/dashboard";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";

const ICONS = {
  "indian-rupee": IndianRupee,
  "trending-up": TrendingUp,
  calendar: Calendar,
  users: Users,
  clock: Clock,
  "shopping-cart": ShoppingCart,
  warehouse: Warehouse,
  "badge-percent": BadgePercent,
  "alert-triangle": AlertTriangle,
  package: Package,
} as const;

const TONE: Record<
  KpiCardData["tone"],
  { iconBg: string; iconColor: string; chart: string }
> = {
  primary: {
    iconBg: "bg-teal-50 dark:bg-teal-950/40",
    iconColor: "text-primary",
    chart: "#0F766E",
  },
  success: {
    iconBg: "bg-green-50 dark:bg-green-950/40",
    iconColor: "text-success",
    chart: "#16A34A",
  },
  warning: {
    iconBg: "bg-amber-50 dark:bg-amber-950/40",
    iconColor: "text-warning",
    chart: "#F59E0B",
  },
  danger: {
    iconBg: "bg-red-50 dark:bg-red-950/40",
    iconColor: "text-danger",
    chart: "#DC2626",
  },
  neutral: {
    iconBg: "bg-slate-100 dark:bg-slate-800",
    iconColor: "text-slate-600 dark:text-slate-300",
    chart: "#64748B",
  },
};

type Props = {
  data: KpiCardData;
  index?: number;
};

export function KpiCard({ data, index = 0 }: Props) {
  const Icon = ICONS[data.icon as keyof typeof ICONS] ?? Package;
  const tone = TONE[data.tone];
  const up = data.changePercent >= 0;
  const display =
    data.format === "currency" ? formatINR(data.value) : data.value.toLocaleString("en-IN");
  const chartData = data.sparkline.map((v, i) => ({ i, v }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.03 }}
      whileHover={{
        y: -6,
        transition: { duration: 0.25 },
      }}
      className="group cursor-pointer rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-primary/40 hover:shadow-[var(--shadow-lift)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-250 group-hover:scale-110",
            tone.iconBg,
          )}
        >
          <Icon className={cn("h-5 w-5", tone.iconColor)} />
        </div>
        <div
          className={cn(
            "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold",
            up
              ? "bg-green-50 text-success dark:bg-green-950/40"
              : "bg-red-50 text-danger dark:bg-red-950/40",
          )}
        >
          {up ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5" />
          )}
          {Math.abs(data.changePercent).toFixed(1)}%
        </div>
      </div>

      <div className="mt-4">
        <div className="text-xs font-medium text-muted-foreground">{data.label}</div>
        <motion.div
          key={display}
          initial={{ opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-1 text-2xl font-semibold tracking-tight text-foreground"
        >
          {display}
        </motion.div>
        <div className="mt-1 text-[11px] text-muted-foreground">
          vs prior{" "}
          {data.format === "currency"
            ? formatINR(data.yesterdayValue)
            : data.yesterdayValue.toLocaleString("en-IN")}
        </div>
      </div>

      <div className="mt-3 h-12">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={`spark-${data.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={tone.chart} stopOpacity={0.35} />
                <stop offset="100%" stopColor={tone.chart} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="v"
              stroke={tone.chart}
              strokeWidth={2}
              fill={`url(#spark-${data.id})`}
              isAnimationActive
              animationDuration={600}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
