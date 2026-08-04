"use client";

import { motion } from "framer-motion";
import {
  UserPlus,
  Receipt,
  Tags,
  Wallet,
  PackagePlus,
  BookOpen,
} from "lucide-react";
import Link from "next/link";

const ACTIONS = [
  { href: "/customers", label: "Add Customer", icon: UserPlus, color: "bg-teal-50 text-primary" },
  { href: "/sales", label: "Create Invoice", icon: Receipt, color: "bg-green-50 text-success" },
  { href: "/pricing", label: "Update Price", icon: Tags, color: "bg-amber-50 text-amber-700" },
  { href: "/ledger", label: "Record Payment", icon: Wallet, color: "bg-sky-50 text-sky-700" },
  { href: "/materials/new", label: "Add Material", icon: PackagePlus, color: "bg-violet-50 text-violet-700" },
  { href: "/ledger", label: "View Ledger", icon: BookOpen, color: "bg-rose-50 text-rose-700" },
];

export function QuickActions() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {ACTIONS.map((action, i) => {
        const Icon = action.icon;
        return (
          <motion.div
            key={action.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03, duration: 0.25 }}
            whileHover={{ y: -6, transition: { duration: 0.25 } }}
          >
            <Link
              href={action.href}
              className="group flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-primary/40 hover:shadow-[var(--shadow-lift)]"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-250 group-hover:scale-110 ${action.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="text-sm font-semibold">{action.label}</div>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
