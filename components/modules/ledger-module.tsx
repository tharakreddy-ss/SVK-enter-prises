"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion } from "framer-motion";
import {
  AlertCircle,
  BookOpen,
  Clock,
  IndianRupee,
  Wallet,
} from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { EnterpriseTable } from "@/components/tables/enterprise-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { PrintActions } from "@/components/print/print-actions";
import { formatCompact, formatINR } from "@/lib/mock-db/utils";
import type { Customer, LedgerEntry } from "@/types/dashboard";

type LedgerModuleData = {
  ledger: LedgerEntry[];
  customers: Customer[];
  cards: {
    receivable: number;
    todaysCollection: number;
    pending: number;
    overdue: number;
  };
  paymentChart: { name: string; paid: number; pending: number }[];
};

type Props = {
  data: LedgerModuleData;
};

function customerName(customers: Customer[], id: string) {
  return customers.find((c) => c.id === id)?.name ?? id;
}

export function LedgerModule({ data }: Props) {
  const recentEntries = useMemo(
    () =>
      [...data.ledger]
        .sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        )
        .slice(0, 8),
    [data.ledger],
  );

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6">
      <ModuleHeader
        title="Ledger"
        description="Customer outstanding balances, payment collections, and debit/credit entries."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Ledger" },
        ]}
        actions={
          <PrintActions
            document={{
              title: "Ledger",
              subtitle: "Customer ledger & receivables",
              summary: [
                {
                  label: "Receivable",
                  value: formatINR(data.cards.receivable),
                },
                {
                  label: "Today's Collection",
                  value: formatINR(data.cards.todaysCollection),
                },
                { label: "Pending", value: formatINR(data.cards.pending) },
                { label: "Overdue", value: formatINR(data.cards.overdue) },
              ],
              sections: [
                {
                  title: "Ledger Entries",
                  columns: [
                    { key: "date", header: "Date" },
                    { key: "customer", header: "Customer" },
                    { key: "description", header: "Description" },
                    { key: "debit", header: "Debit", align: "right" },
                    { key: "credit", header: "Credit", align: "right" },
                    { key: "balance", header: "Balance", align: "right" },
                  ],
                  rows: data.ledger.slice(0, 100).map((l) => ({
                    date: new Date(l.date).toLocaleDateString("en-IN"),
                    customer: customerName(data.customers, l.customerId),
                    description: l.description,
                    debit: l.debit ? formatINR(l.debit) : "—",
                    credit: l.credit ? formatINR(l.credit) : "—",
                    balance: formatINR(l.balance),
                  })),
                },
              ],
            }}
          />
        }
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Receivable"
          value={formatINR(data.cards.receivable)}
          hint="Outstanding from all customers"
          icon={IndianRupee}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Today's Collection"
          value={formatINR(data.cards.todaysCollection)}
          hint="Payments received today"
          icon={Wallet}
          tone="success"
          index={1}
        />
        <SummaryCard
          label="Pending Collection"
          value={formatINR(data.cards.pending)}
          hint="Awaiting settlement"
          icon={Clock}
          tone="warning"
          index={2}
        />
        <SummaryCard
          label="Overdue Payments"
          value={formatINR(data.cards.overdue)}
          hint="High-balance accounts (> ₹50K)"
          icon={AlertCircle}
          tone="danger"
          index={3}
        />
      </section>

      <section className="mb-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Customer Outstanding
        </h2>
        <EnterpriseTable
          rows={data.customers}
          rowKey={(c) => c.id}
          searchPlaceholder="Search customers…"
          searchFn={(c, q) =>
            c.name.toLowerCase().includes(q) ||
            c.phone.includes(q) ||
            c.village.toLowerCase().includes(q)
          }
          columns={[
            {
              key: "name",
              header: "Customer",
              sortable: true,
              sortValue: (c) => c.name,
              render: (c) => (
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                    style={{ backgroundColor: c.avatarColor }}
                  >
                    {c.name.charAt(0)}
                  </span>
                  <div>
                    <div className="font-medium">{c.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {c.village}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: "phone",
              header: "Phone",
              render: (c) => c.phone,
            },
            {
              key: "pending",
              header: "Pending",
              sortable: true,
              sortValue: (c) => c.pendingAmount,
              render: (c) => (
                <span
                  className={
                    c.pendingAmount > 0
                      ? "font-semibold text-amber-700 dark:text-amber-400"
                      : ""
                  }
                >
                  {formatINR(c.pendingAmount)}
                </span>
              ),
            },
            {
              key: "paid",
              header: "Paid",
              sortable: true,
              sortValue: (c) => c.paidAmount,
              render: (c) => formatINR(c.paidAmount),
            },
            {
              key: "total",
              header: "Total Purchased",
              sortable: true,
              sortValue: (c) => c.totalPurchased,
              render: (c) => formatINR(c.totalPurchased),
            },
            {
              key: "lastPayment",
              header: "Last Payment",
              sortable: true,
              sortValue: (c) => c.lastPaymentDate,
              render: (c) =>
                new Date(c.lastPaymentDate).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }),
            },
            {
              key: "status",
              header: "Status",
              render: (c) => <StatusBadge value={c.status} />,
            },
          ]}
        />
      </section>

      <section className="mb-6 grid gap-4 xl:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          whileHover={{ y: -6, transition: { duration: 0.25 } }}
          className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-primary/30 hover:shadow-[var(--shadow-lift)] xl:col-span-2"
        >
          <h3 className="mb-4 text-sm font-semibold tracking-tight">
            Payment Collections by Customer
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.paymentChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis
                  tickFormatter={(v) => formatCompact(v)}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip formatter={(v) => formatINR(Number(v))} />
                <Legend />
                <Bar dataKey="paid" stackId="a" fill="#16A34A" radius={[0, 0, 0, 0]} />
                <Bar
                  dataKey="pending"
                  stackId="a"
                  fill="#DC2626"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.14 }}
          whileHover={{ y: -6, transition: { duration: 0.25 } }}
          className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-[box-shadow,border-color] duration-250 hover:border-primary/30 hover:shadow-[var(--shadow-lift)]"
        >
          <h3 className="mb-4 text-sm font-semibold tracking-tight">
            Recent Ledger Activity
          </h3>
          <ol className="relative max-h-72 space-y-4 overflow-y-auto border-l border-border pl-5">
            {recentEntries.map((entry) => (
              <li key={entry.id} className="relative">
                <span className="absolute -left-[27px] flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm">
                  <BookOpen className="h-3.5 w-3.5" />
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={entry.type} />
                  <span className="text-sm font-medium">{entry.description}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  {customerName(data.customers, entry.customerId)} ·{" "}
                  {entry.debit > 0
                    ? `Dr ${formatINR(entry.debit)}`
                    : `Cr ${formatINR(entry.credit)}`}{" "}
                  · Bal {formatINR(entry.balance)} ·{" "}
                  {new Date(entry.date).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </li>
            ))}
          </ol>
        </motion.div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Ledger Entries
        </h2>
        <EnterpriseTable
          rows={data.ledger}
          rowKey={(e) => e.id}
          searchPlaceholder="Search entries…"
          searchFn={(e, q) =>
            e.description.toLowerCase().includes(q) ||
            e.type.toLowerCase().includes(q) ||
            customerName(data.customers, e.customerId)
              .toLowerCase()
              .includes(q)
          }
          pageSizeOptions={[10, 15, 25]}
          columns={[
            {
              key: "date",
              header: "Date",
              sortable: true,
              sortValue: (e) => e.date,
              render: (e) =>
                new Date(e.date).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }),
            },
            {
              key: "customer",
              header: "Customer",
              sortable: true,
              sortValue: (e) => customerName(data.customers, e.customerId),
              render: (e) => customerName(data.customers, e.customerId),
            },
            {
              key: "type",
              header: "Type",
              render: (e) => <StatusBadge value={e.type} />,
            },
            {
              key: "description",
              header: "Description",
              render: (e) => e.description,
            },
            {
              key: "debit",
              header: "Debit",
              sortable: true,
              sortValue: (e) => e.debit,
              render: (e) =>
                e.debit > 0 ? (
                  <span className="font-medium text-red-700 dark:text-red-400">
                    {formatINR(e.debit)}
                  </span>
                ) : (
                  "—"
                ),
            },
            {
              key: "credit",
              header: "Credit",
              sortable: true,
              sortValue: (e) => e.credit,
              render: (e) =>
                e.credit > 0 ? (
                  <span className="font-medium text-green-700 dark:text-green-400">
                    {formatINR(e.credit)}
                  </span>
                ) : (
                  "—"
                ),
            },
            {
              key: "balance",
              header: "Balance",
              sortable: true,
              sortValue: (e) => e.balance,
              render: (e) => (
                <span className="font-semibold">{formatINR(e.balance)}</span>
              ),
            },
            {
              key: "createdBy",
              header: "Created By",
              render: (e) => e.createdBy,
            },
          ]}
        />
      </section>
    </div>
  );
}
