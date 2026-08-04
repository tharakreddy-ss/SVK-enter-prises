"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/helpers";

type Props = {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: "primary" | "success" | "warning" | "danger" | "neutral";
  index?: number;
};

const tones = {
  primary: "bg-teal-50 text-primary dark:bg-teal-950/40",
  success: "bg-green-50 text-success dark:bg-green-950/40",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-950/40",
  danger: "bg-red-50 text-danger dark:bg-red-950/40",
  neutral: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

export function SummaryCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
  index = 0,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      whileHover={{ y: -6, transition: { duration: 0.25 } }}
      className="group cursor-pointer rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-primary/35 hover:shadow-[var(--shadow-lift)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-muted-foreground">{label}</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight">{value}</div>
          {hint ? <div className="mt-1 text-[11px] text-muted-foreground">{hint}</div> : null}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-250 group-hover:scale-110",
            tones[tone],
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
