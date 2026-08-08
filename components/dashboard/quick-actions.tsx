"use client";

import { motion } from "framer-motion";
import {
  UserPlus,
  Receipt,
  Wallet,
  PackagePlus,
  BookOpen,
  ClipboardPlus,
  Truck,
} from "lucide-react";
import Link from "next/link";

const ACTIONS = [
  {
    href: "/place-order",
    label: "Place an Order",
    icon: ClipboardPlus,
    color: "bg-teal-50 text-primary",
  },
  {
    href: "/customers",
    label: "Add Customer",
    icon: UserPlus,
    color: "bg-sky-50 text-sky-700",
  },
  {
    href: "/sales",
    label: "Sales Invoices",
    icon: Receipt,
    color: "bg-green-50 text-success",
  },
  {
    href: "/customers",
    label: "Record Payment",
    icon: Wallet,
    color: "bg-amber-50 text-amber-700",
  },
  {
    href: "/materials/new",
    label: "Add Material",
    icon: PackagePlus,
    color: "bg-violet-50 text-violet-700",
  },
  {
    href: "/suppliers",
    label: "Suppliers",
    icon: Truck,
    color: "bg-orange-50 text-orange-700",
  },
  {
    href: "/ledger",
    label: "View Ledger",
    icon: BookOpen,
    color: "bg-rose-50 text-rose-700",
  },
];

export function QuickActions() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {ACTIONS.map((action, i) => {
        const Icon = action.icon;
        return (
          <motion.div
            key={`${action.href}-${action.label}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03, duration: 0.25 }}
          >
            <Link
              href={action.href}
              className="card-3d card-3d-interactive group flex items-center gap-3 p-4"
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
