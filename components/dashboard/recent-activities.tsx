"use client";

import { motion } from "framer-motion";
import {
  UserPlus,
  Tags,
  BookOpen,
  FileText,
  Wallet,
  Package,
  UserCog,
  Settings,
} from "lucide-react";
import type { DashboardAnalytics } from "@/services/dashboard-analytics.service";

const ICONS = {
  customer: UserPlus,
  price: Tags,
  ledger: BookOpen,
  invoice: FileText,
  payment: Wallet,
  stock: Package,
  user: UserCog,
  settings: Settings,
} as const;

type Props = {
  activities: DashboardAnalytics["activities"];
};

export function RecentActivities({ activities }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-primary/30 hover:shadow-[var(--shadow-lift)]"
    >
      <h3 className="mb-4 text-sm font-semibold">Recent Activities</h3>
      <ol className="relative space-y-4 border-l border-border pl-5">
        {activities.map((a) => {
          const Icon = ICONS[a.type];
          return (
            <li key={a.id} className="relative">
              <span className="absolute -left-[27px] flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="text-sm font-medium">{a.message}</div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">
                {a.user} ·{" "}
                {new Date(a.timestamp).toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </li>
          );
        })}
      </ol>
    </motion.div>
  );
}
