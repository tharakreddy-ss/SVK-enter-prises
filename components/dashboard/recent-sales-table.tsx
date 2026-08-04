"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { DashboardAnalytics } from "@/services/dashboard-analytics.service";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";

type Props = {
  rows: DashboardAnalytics["recentSales"];
};

export function RecentSalesTable({ rows }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className="overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-primary/30 hover:shadow-[var(--shadow-lift)]"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold">Recent Sales</h3>
        <Link href="/sales" className="text-xs font-medium text-primary hover:underline">
          View all
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-muted/60 text-left text-[11px] uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Paid</th>
              <th className="px-4 py-3">Pending</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="cursor-pointer border-t border-border/70 transition hover:bg-primary/5"
                onClick={() => {
                  window.location.href = `/sales`;
                }}
              >
                <td className="px-4 py-3 font-mono text-xs text-primary">{row.invoice}</td>
                <td className="px-4 py-3 font-medium">{row.customer}</td>
                <td className="px-4 py-3 text-muted-foreground">{row.items}</td>
                <td className="px-4 py-3">{formatINR(row.amount)}</td>
                <td className="px-4 py-3 text-success">{formatINR(row.paid)}</td>
                <td className="px-4 py-3 text-warning">{formatINR(row.pending)}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "rounded-lg px-2 py-0.5 text-[11px] font-semibold",
                      row.status === "Paid" && "bg-green-50 text-success",
                      row.status === "Partial" && "bg-amber-50 text-amber-700",
                      row.status === "Unpaid" && "bg-red-50 text-danger",
                    )}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(row.date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
