"use client";

import { motion } from "framer-motion";
import type { DashboardAnalytics } from "@/services/dashboard-analytics.service";
import { formatINR } from "@/lib/mock-db/utils";

type Props = {
  customers: DashboardAnalytics["topCustomers"];
};

export function TopCustomers({ customers }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-primary/30 hover:shadow-[var(--shadow-lift)]"
    >
      <h3 className="mb-4 text-sm font-semibold">Top Customers</h3>
      <div className="space-y-3">
        {customers.map((c, i) => (
          <div key={c.id} className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-white"
              style={{ backgroundColor: c.avatarColor }}
            >
              {c.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-medium">{c.name}</span>
                <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  #{i + 1}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">
                Pending {formatINR(c.pending)} · Last{" "}
                {c.lastOrder
                  ? new Date(c.lastOrder).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                    })
                  : "—"}
              </div>
            </div>
            <div className="text-right text-sm font-semibold">
              {formatINR(c.totalPurchase)}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
