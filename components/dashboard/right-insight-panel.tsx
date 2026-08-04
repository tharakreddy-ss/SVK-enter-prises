"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, AlertTriangle, Wallet, CheckSquare } from "lucide-react";
import { useUiStore } from "@/store/ui-store";
import type { DashboardAnalytics } from "@/services/dashboard-analytics.service";
import { formatINR } from "@/lib/mock-db/utils";

type Props = {
  data: DashboardAnalytics;
};

export function RightInsightPanel({ data }: Props) {
  const { rightPanelOpen } = useUiStore();

  return (
    <AnimatePresence>
      {rightPanelOpen && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 300, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="hidden h-full shrink-0 overflow-hidden border-l border-border bg-card/80 lg:block"
        >
          <div className="h-full w-[300px] space-y-5 overflow-y-auto p-4">
            <section>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Bell className="h-4 w-4 text-primary" />
                Notifications
              </div>
              <div className="space-y-2">
                {data.notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-border bg-muted/40 px-3 py-2.5"
                  >
                    <div className="text-xs font-semibold">{n.title}</div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">{n.body}</div>
                    <div className="mt-1 text-[10px] text-muted-foreground">{n.time}</div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Wallet className="h-4 w-4 text-warning" />
                Pending Payments
              </div>
              <div className="space-y-2">
                {data.pendingPayments.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border border-border px-3 py-2"
                  >
                    <span className="truncate text-xs font-medium">{c.name}</span>
                    <span className="text-xs font-semibold text-warning">
                      {formatINR(c.pendingAmount)}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <AlertTriangle className="h-4 w-4 text-danger" />
                Low Stock Alerts
              </div>
              <div className="space-y-2">
                {data.lowStockTable.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-red-100 bg-red-50/70 px-3 py-2 text-xs dark:border-red-900/40 dark:bg-red-950/30"
                  >
                    <div className="font-semibold">{m.name}</div>
                    <div className="text-muted-foreground">
                      {m.stock} left · min {m.minStock}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <CheckSquare className="h-4 w-4 text-success" />
                Today&apos;s Tasks
              </div>
              <ul className="space-y-2">
                {data.todaysTasks.map((task) => (
                  <li
                    key={task}
                    className="rounded-xl border border-border px-3 py-2 text-xs text-muted-foreground"
                  >
                    {task}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
