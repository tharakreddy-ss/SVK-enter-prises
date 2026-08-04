"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { DashboardAnalytics } from "@/services/dashboard-analytics.service";

type Props = {
  rows: DashboardAnalytics["lowStockTable"];
};

export function LowStockTable({ rows }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-danger/30 hover:shadow-[var(--shadow-lift)]"
    >
      <h3 className="mb-3 text-sm font-semibold">Low Stock Alerts</h3>
      <div className="space-y-3">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">All stock levels healthy.</p>
        ) : (
          rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/40 px-3 py-2.5"
            >
              <div>
                <div className="text-sm font-medium">{row.name}</div>
                <div className="text-xs text-muted-foreground">
                  {row.stock} / min {row.minStock} {row.unit} · {row.brand}
                </div>
              </div>
              <Button size="sm" variant="outline">
                Reorder
              </Button>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
