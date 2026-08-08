"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { X } from "lucide-react";
import { MaterialThumb } from "@/components/modules/material-image-upload";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { SummaryCard } from "@/components/cards/summary-card";
import { formatCompact, formatINR } from "@/lib/mock-db/utils";
import type { getMaterialDetail } from "@/services/modules.service";
import {
  IndianRupee,
  Package,
  ShoppingCart,
  TrendingUp,
  Calendar,
  CalendarDays,
  Boxes,
  BadgePercent,
} from "lucide-react";

type Detail = NonNullable<ReturnType<typeof getMaterialDetail>>;

type Props = {
  open: boolean;
  detail: Detail | null;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function MaterialDetailDrawer({
  open,
  detail,
  onClose,
  onEdit,
  onDelete,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && detail ? (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[40vw] min-w-[360px] flex-col border-l border-border bg-card shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div className="flex items-center gap-3">
                <MaterialThumb
                  imageUrl={detail.material.imageUrl}
                  imageEmoji={detail.material.imageEmoji}
                  category={detail.material.category}
                  name={detail.material.name}
                  className="h-14 w-14 rounded-2xl text-3xl"
                />
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    {detail.material.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {detail.material.brand} · {detail.material.supplier}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                {onEdit ? (
                  <Button variant="secondary" size="sm" onClick={onEdit}>
                    Edit
                  </Button>
                ) : null}
                {onDelete ? (
                  <Button variant="danger" size="sm" onClick={onDelete}>
                    Delete
                  </Button>
                ) : null}
                <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              <section className="grid gap-3 sm:grid-cols-2">
                <Info label="Purchase Price" value={formatINR(detail.material.purchasePrice)} />
                <Info label="Selling Price" value={formatINR(detail.material.sellingPrice)} />
                <Info
                  label="Remaining Stock"
                  value={`${detail.material.remainingStock.toLocaleString("en-IN")} ${detail.material.unit}`}
                />
                <Info
                  label="Sold Stock"
                  value={`${detail.material.soldStock.toLocaleString("en-IN")} ${detail.material.unit}`}
                />
                <Info label="Total Revenue" value={formatINR(detail.summary.totalRevenue)} />
                <Info label="Total Profit" value={formatINR(detail.summary.totalProfit)} />
                <Info
                  label="Last Updated"
                  value={new Date(detail.material.lastUpdated).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                />
                <Info label="Supplier" value={detail.material.supplier} />
              </section>

              <section>
                <h3 className="mb-3 text-sm font-semibold">Sales Summary</h3>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <SummaryCard label="Today's Sales" value={formatINR(detail.summary.todaysSales)} icon={IndianRupee} tone="primary" index={0} />
                  <SummaryCard label="Today's Qty" value={detail.summary.todaysQty.toLocaleString("en-IN")} icon={ShoppingCart} tone="neutral" index={1} />
                  <SummaryCard label="Weekly Sales" value={formatINR(detail.summary.weeklySales)} icon={Calendar} tone="success" index={2} />
                  <SummaryCard label="Monthly Sales" value={formatINR(detail.summary.monthlySales)} icon={CalendarDays} tone="primary" index={3} />
                  <SummaryCard label="Total Qty Sold" value={detail.summary.totalQty.toLocaleString("en-IN")} icon={Boxes} tone="neutral" index={4} />
                  <SummaryCard label="Total Revenue" value={formatINR(detail.summary.totalRevenue)} icon={TrendingUp} tone="success" index={5} />
                  <SummaryCard label="Total Profit" value={formatINR(detail.summary.totalProfit)} icon={BadgePercent} tone="warning" index={6} />
                  <SummaryCard label="Avg Selling Price" value={formatINR(detail.summary.avgSellingPrice)} icon={Package} tone="primary" index={7} />
                </div>
              </section>

              <section className="grid gap-4 xl:grid-cols-2">
                <ChartCard title="Daily Sales Trend">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={detail.charts.dailyTrend}>
                      <defs>
                        <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0F766E" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#0F766E" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={2} />
                      <YAxis tickFormatter={(v) => formatCompact(v)} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v) => formatINR(Number(v))} />
                      <Area type="monotone" dataKey="revenue" stroke="#0F766E" fill="url(#revFill)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Quantity Sold Trend">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={detail.charts.dailyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={2} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="quantity" stroke="#16A34A" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Weekly Sales">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={detail.charts.weeklyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tickFormatter={(v) => formatCompact(v)} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v) => formatINR(Number(v))} />
                      <Bar dataKey="revenue" fill="#0F766E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Monthly Revenue">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={detail.charts.monthlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tickFormatter={(v) => formatCompact(v)} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v) => formatINR(Number(v))} />
                      <Bar dataKey="revenue" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </section>

              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Sales History</h3>
                  <span className="text-xs text-muted-foreground">
                    {detail.history.length} invoices
                  </span>
                </div>
                <div className="overflow-hidden rounded-xl border border-border">
                  <div className="max-h-80 overflow-auto">
                    <table className="min-w-full text-sm">
                      <thead className="sticky top-0 z-10 bg-muted/95 text-left text-[11px] uppercase tracking-wide text-muted-foreground backdrop-blur">
                        <tr>
                          <th className="px-3 py-2.5">Date</th>
                          <th className="px-3 py-2.5">Invoice</th>
                          <th className="px-3 py-2.5">Customer</th>
                          <th className="px-3 py-2.5">Qty</th>
                          <th className="px-3 py-2.5">Rate</th>
                          <th className="px-3 py-2.5">Total</th>
                          <th className="px-3 py-2.5">Status</th>
                          <th className="px-3 py-2.5">Sold By</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.history.map((row) => (
                          <tr
                            key={row.id}
                            className="border-t border-border/70 transition hover:bg-primary/5"
                          >
                            <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                              {new Date(row.date).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-xs text-primary">
                              {row.invoiceNumber}
                            </td>
                            <td className="px-3 py-2.5 font-medium">{row.customerName}</td>
                            <td className="px-3 py-2.5">
                              {row.quantity.toLocaleString("en-IN")}
                            </td>
                            <td className="px-3 py-2.5">{formatINR(row.sellingPrice)}</td>
                            <td className="px-3 py-2.5 font-semibold">
                              {formatINR(row.totalAmount)}
                            </td>
                            <td className="px-3 py-2.5">
                              <StatusBadge value={row.status} />
                            </td>
                            <td className="px-3 py-2.5 text-muted-foreground">
                              {row.soldBy}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 px-3 py-2.5">
      <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-soft)]">
      <h4 className="mb-2 text-xs font-semibold text-muted-foreground">{title}</h4>
      <div className="h-44">{children}</div>
    </div>
  );
}
