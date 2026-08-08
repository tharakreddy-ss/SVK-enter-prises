"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  IndianRupee,
  TrendingDown,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { EnterpriseTable } from "@/components/tables/enterprise-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { PrintActions } from "@/components/print/print-actions";
import { formatINR } from "@/lib/mock-db/utils";
import {
  defaultPeriodValue,
  type FinancePeriodKind,
} from "@/lib/finance/period";
import {
  getFinanceData,
  type FinanceLine,
  type FinanceSection,
} from "@/services/finance.service";
import { cn } from "@/lib/helpers";

type Props = {
  section: FinanceSection;
  basePath?: string;
};

const PERIOD_OPTIONS: { id: FinancePeriodKind; label: string }[] = [
  { id: "day", label: "Per day" },
  { id: "week", label: "Per week" },
  { id: "month", label: "Per month" },
  { id: "year", label: "Per year" },
];

const SECTION_META: Record<
  FinanceSection,
  { title: string; description: string; crumb: string }
> = {
  revenue: {
    title: "Revenue",
    description: "Sales income for the selected period.",
    crumb: "Revenue",
  },
  expenses: {
    title: "Expenses",
    description: "Staff salary accruals and supplier purchase orders.",
    crumb: "Expenses",
  },
  "profit-loss": {
    title: "Profit & Loss",
    description: "Revenue minus expenses for the selected period.",
    crumb: "Profit & Loss",
  },
};

function fmtDateTime(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtDate(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function FinanceModule({ section, basePath = "" }: Props) {
  const home = basePath ? `${basePath}/dashboard` : "/dashboard";
  const financeBase = basePath ? `${basePath}/finance` : "/finance";

  const [kind, setKind] = useState<FinancePeriodKind>("month");
  const [value, setValue] = useState(() => defaultPeriodValue("month"));

  const data = useMemo(
    () => getFinanceData({ kind, value }),
    [kind, value],
  );

  const meta = SECTION_META[section];
  const isProfit = data.cards.profitLoss >= 0;

  function onKindChange(next: FinancePeriodKind) {
    setKind(next);
    setValue(defaultPeriodValue(next));
  }

  const nav = [
    { id: "revenue" as const, href: `${financeBase}/revenue`, label: "Revenue" },
    {
      id: "expenses" as const,
      href: `${financeBase}/expenses`,
      label: "Expenses",
    },
    {
      id: "profit-loss" as const,
      href: `${financeBase}/profit-loss`,
      label: "Profit & Loss",
    },
  ];

  const printRows =
    section === "revenue"
      ? data.revenueLines.map((l) => ({
          date: fmtDateTime(l.date),
          category: l.category,
          description: l.description,
          amount: formatINR(l.amount),
          meta: l.meta ?? "",
        }))
      : section === "expenses"
        ? data.expenseLines.map((l) => ({
            date: fmtDate(l.date),
            category: l.category,
            description: l.description,
            amount: formatINR(l.amount),
            meta: l.meta ?? "",
          }))
        : [
            {
              date: data.period.label,
              category: "Summary",
              description: "Revenue",
              amount: formatINR(data.cards.revenue),
              meta: `${data.cards.salesCount} sale lines`,
            },
            {
              date: data.period.label,
              category: "Summary",
              description: "Expenses",
              amount: formatINR(data.cards.expenses),
              meta: `Staff ${formatINR(data.cards.staffExpense)} · Suppliers ${formatINR(data.cards.supplierExpense)}`,
            },
            {
              date: data.period.label,
              category: "Result",
              description: data.cards.result,
              amount: formatINR(Math.abs(data.cards.profitLoss)),
              meta: isProfit ? "Profit" : "Loss",
            },
          ];

  return (
    <div className="module-page">
      <ModuleHeader
        title={meta.title}
        description={meta.description}
        breadcrumbs={[
          { label: "Dashboard", href: home },
          { label: "Finance", href: `${financeBase}/revenue` },
          { label: meta.crumb },
        ]}
        actions={
          <PrintActions
            document={{
              title: `Finance · ${meta.title}`,
              subtitle: data.period.label,
              summary: [
                { label: "Period", value: data.period.label },
                { label: "Revenue", value: formatINR(data.cards.revenue) },
                { label: "Expenses", value: formatINR(data.cards.expenses) },
                {
                  label: data.cards.result,
                  value: formatINR(Math.abs(data.cards.profitLoss)),
                },
              ],
              sections: [
                {
                  columns: [
                    { key: "date", header: "Date" },
                    { key: "category", header: "Category" },
                    { key: "description", header: "Description" },
                    { key: "amount", header: "Amount", align: "right" },
                    { key: "meta", header: "Details" },
                  ],
                  rows: printRows,
                },
              ],
            }}
          />
        }
      />

      {/* Section tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {nav.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={cn(
              "rounded-xl border px-3 py-2 text-sm font-semibold transition",
              section === item.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:border-primary/40",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {/* Period filters */}
      <section className="mb-4 card-3d card-3d-static p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <CalendarRange className="h-4 w-4 text-primary" />
          Period filter
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-wrap gap-2">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onKindChange(opt.id)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-sm font-medium transition",
                  kind === opt.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:bg-muted",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="min-w-[200px]">
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {kind === "day"
                ? "Select date"
                : kind === "week"
                  ? "Select week"
                  : kind === "month"
                    ? "Select month"
                    : "Select year"}
            </label>
            {kind === "day" ? (
              <input
                type="date"
                className={fieldClass}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            ) : null}
            {kind === "week" ? (
              <input
                type="week"
                className={fieldClass}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            ) : null}
            {kind === "month" ? (
              <input
                type="month"
                className={fieldClass}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            ) : null}
            {kind === "year" ? (
              <select
                className={fieldClass}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              >
                {Array.from({ length: 8 }, (_, i) => {
                  const y = new Date().getFullYear() - i;
                  return (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  );
                })}
              </select>
            ) : null}
          </div>

          <div className="rounded-xl bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
            Showing:{" "}
            <span className="font-semibold text-foreground">
              {data.period.label}
            </span>
            <span className="mx-1">·</span>
            {data.period.days} day{data.period.days === 1 ? "" : "s"}
          </div>
        </div>
      </section>

      {/* Summary cards by section */}
      {section === "revenue" ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Total Revenue"
            value={formatINR(data.cards.revenue)}
            hint={`${data.cards.salesCount} sale line(s)`}
            icon={IndianRupee}
            tone="primary"
            index={0}
          />
          <SummaryCard
            label="Taxable"
            value={formatINR(data.cards.revenueTaxable)}
            icon={Wallet}
            tone="neutral"
            index={1}
          />
          <SummaryCard
            label="GST"
            value={formatINR(data.cards.revenueGst)}
            icon={TrendingUp}
            tone="warning"
            index={2}
          />
          <SummaryCard
            label="Collected"
            value={formatINR(data.cards.revenueCollected)}
            hint={`Discount ${formatINR(data.cards.revenueDiscount)}`}
            icon={ArrowUpRight}
            tone="success"
            index={3}
          />
        </div>
      ) : null}

      {section === "expenses" ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Total Expenses"
            value={formatINR(data.cards.expenses)}
            icon={ArrowDownRight}
            tone="danger"
            index={0}
          />
          <SummaryCard
            label="Staff Salary"
            value={formatINR(data.cards.staffExpense)}
            hint={`${data.cards.staffCount} staff accrued`}
            icon={Users}
            tone="warning"
            index={1}
          />
          <SummaryCard
            label="Supplier Orders"
            value={formatINR(data.cards.supplierExpense)}
            hint={`${data.cards.supplierOrderCount} order(s)`}
            icon={Truck}
            tone="neutral"
            index={2}
          />
          <SummaryCard
            label="Vs Revenue"
            value={formatINR(data.cards.revenue)}
            hint="Sales in same period"
            icon={IndianRupee}
            tone="primary"
            index={3}
          />
        </div>
      ) : null}

      {section === "profit-loss" ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Revenue"
            value={formatINR(data.cards.revenue)}
            icon={TrendingUp}
            tone="success"
            index={0}
          />
          <SummaryCard
            label="Expenses"
            value={formatINR(data.cards.expenses)}
            hint={`Staff ${formatINR(data.cards.staffExpense)} + Suppliers ${formatINR(data.cards.supplierExpense)}`}
            icon={TrendingDown}
            tone="danger"
            index={1}
          />
          <SummaryCard
            label={data.cards.result}
            value={formatINR(Math.abs(data.cards.profitLoss))}
            hint="Revenue − Expenses"
            icon={isProfit ? TrendingUp : TrendingDown}
            tone={isProfit ? "success" : "danger"}
            index={2}
          />
          <SummaryCard
            label="Margin"
            value={`${
              data.cards.revenue > 0
                ? ((data.cards.profitLoss / data.cards.revenue) * 100).toFixed(1)
                : "0.0"
            }%`}
            icon={Wallet}
            tone="primary"
            index={3}
          />
        </div>
      ) : null}

      {section === "profit-loss" ? (
        <section className="mb-6 overflow-hidden card-3d card-3d-static">
          <div
            className={cn(
              "px-5 py-4 text-sm font-semibold",
              isProfit
                ? "bg-green-50 text-success dark:bg-green-950/30"
                : "bg-red-50 text-danger dark:bg-red-950/30",
            )}
          >
            {isProfit ? "Net Profit" : "Net Loss"} for {data.period.label}:{" "}
            {formatINR(Math.abs(data.cards.profitLoss))}
          </div>
          <div className="grid gap-0 sm:grid-cols-3">
            <PnLStat
              label="Revenue (Sales)"
              value={formatINR(data.cards.revenue)}
              tone="success"
            />
            <PnLStat
              label="Expenses"
              value={formatINR(data.cards.expenses)}
              tone="danger"
            />
            <PnLStat
              label="Revenue − Expenses"
              value={formatINR(data.cards.profitLoss)}
              tone={isProfit ? "success" : "danger"}
            />
          </div>
          <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-2">
            <BreakdownList
              title="Expense breakdown"
              items={[
                {
                  label: "Staff salary",
                  value: data.cards.staffExpense,
                },
                {
                  label: "Supplier orders",
                  value: data.cards.supplierExpense,
                },
              ]}
            />
            <BreakdownList
              title="Revenue snapshot"
              items={[
                { label: "Taxable", value: data.cards.revenueTaxable },
                { label: "GST", value: data.cards.revenueGst },
                { label: "Discount", value: data.cards.revenueDiscount },
                { label: "Collected", value: data.cards.revenueCollected },
              ]}
            />
          </div>
        </section>
      ) : null}

      {section === "revenue" ? (
        <LinesTable
          title="Sales revenue entries"
          empty="No sales in this period."
          rows={data.revenueLines}
          amountTone="success"
        />
      ) : null}

      {section === "expenses" ? (
        <div className="space-y-6">
          <LinesTable
            title="Supplier order expenses"
            empty="No supplier orders in this period."
            rows={data.supplierLines}
            amountTone="danger"
          />
          <LinesTable
            title="Staff salary expenses"
            empty="No staff salary accrued for this period."
            rows={data.staffLines}
            amountTone="danger"
            dateMode="label"
          />
        </div>
      ) : null}

      {section === "profit-loss" ? (
        <div className="space-y-6">
          <LinesTable
            title="Revenue lines"
            empty="No sales in this period."
            rows={data.revenueLines}
            amountTone="success"
          />
          <LinesTable
            title="Expense lines"
            empty="No expenses in this period."
            rows={data.expenseLines}
            amountTone="danger"
          />
        </div>
      ) : null}
    </div>
  );
}

function PnLStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "success" | "danger";
}) {
  return (
    <div className="border-b border-border px-5 py-4 sm:border-b-0 sm:border-r sm:last:border-r-0">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "mt-1 text-xl font-semibold",
          tone === "success" ? "text-success" : "text-danger",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function BreakdownList({
  title,
  items,
}: {
  title: string;
  items: { label: string; value: number }[];
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <ul className="space-y-2 text-sm">
        {items.map((item) => (
          <li
            key={item.label}
            className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2"
          >
            <span className="text-muted-foreground">{item.label}</span>
            <span className="font-medium">{formatINR(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LinesTable({
  title,
  empty,
  rows,
  amountTone,
  dateMode = "datetime",
}: {
  title: string;
  empty: string;
  rows: FinanceLine[];
  amountTone: "success" | "danger";
  dateMode?: "datetime" | "label";
}) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          {empty}
        </div>
      ) : (
        <EnterpriseTable
          rows={rows}
          rowKey={(r) => r.id}
          searchPlaceholder="Search description, category…"
          searchFn={(r, q) =>
            [r.description, r.category, r.meta ?? ""]
              .join(" ")
              .toLowerCase()
              .includes(q)
          }
          pageSizeOptions={[10, 15, 25, 50]}
          columns={[
            {
              key: "date",
              header: "Date",
              sortable: true,
              sortValue: (r) => r.date,
              className: "whitespace-nowrap",
              render: (r) =>
                dateMode === "datetime" ? fmtDateTime(r.date) : fmtDate(r.date),
            },
            {
              key: "category",
              header: "Category",
              render: (r) => <StatusBadge value={r.category} />,
            },
            {
              key: "description",
              header: "Description",
              render: (r) => (
                <div>
                  <div className="font-medium">{r.description}</div>
                  {r.meta ? (
                    <div className="text-[11px] text-muted-foreground">
                      {r.meta}
                    </div>
                  ) : null}
                </div>
              ),
            },
            {
              key: "amount",
              header: "Amount",
              sortable: true,
              sortValue: (r) => r.amount,
              render: (r) => (
                <span
                  className={cn(
                    "font-semibold",
                    amountTone === "success" ? "text-success" : "text-danger",
                  )}
                >
                  {formatINR(r.amount)}
                </span>
              ),
            },
          ]}
        />
      )}
    </section>
  );
}

const fieldClass =
  "h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";
