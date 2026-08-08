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
  primary:
    "bg-gradient-to-br from-teal-50 to-teal-100/80 text-primary shadow-inner dark:from-teal-950/50 dark:to-teal-900/30",
  success:
    "bg-gradient-to-br from-green-50 to-emerald-100/80 text-success shadow-inner dark:from-green-950/50 dark:to-green-900/30",
  warning:
    "bg-gradient-to-br from-amber-50 to-orange-100/70 text-amber-700 shadow-inner dark:from-amber-950/50 dark:to-amber-900/30",
  danger:
    "bg-gradient-to-br from-red-50 to-rose-100/80 text-danger shadow-inner dark:from-red-950/50 dark:to-red-900/30",
  neutral:
    "bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-600 shadow-inner dark:from-slate-800 dark:to-slate-700 dark:text-slate-300",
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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: index * 0.045 }}
      className="card-3d card-3d-interactive group p-4 md:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            {label}
          </div>
          <div className="mt-1.5 truncate text-2xl font-bold tracking-tight text-foreground md:text-[1.65rem]">
            {value}
          </div>
          {hint ? (
            <div className="mt-1.5 line-clamp-2 text-[11px] font-medium text-muted-foreground">
              {hint}
            </div>
          ) : null}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-250 group-hover:scale-110 group-hover:rotate-3",
            tones[tone],
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
