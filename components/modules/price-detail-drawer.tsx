"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { MaterialThumb } from "@/components/modules/material-image-upload";
import { formatCompact, formatINR } from "@/lib/mock-db/utils";
import type { getMaterialPriceDetail } from "@/services/modules.service";

type Detail = NonNullable<ReturnType<typeof getMaterialPriceDetail>>;

type Props = {
  open: boolean;
  detail: Detail | null;
  onClose: () => void;
};

export function PriceDetailDrawer({ open, detail, onClose }: Props) {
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
                    {detail.material.brand}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              <section className="grid gap-3 sm:grid-cols-2">
                <Info label="Purchase Price" value={formatINR(detail.material.purchasePrice)} />
                <Info label="Selling Price" value={formatINR(detail.material.sellingPrice)} />
                <Info label="GST" value={`${detail.material.gstPercent}%`} />
                <Info
                  label="Status"
                  value={detail.material.status}
                  badge
                />
                <Info
                  label="Last Updated"
                  value={new Date(detail.material.lastUpdated).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                />
                <Info
                  label="Updated By"
                  value={detail.material.lastUpdatedBy ?? "System"}
                />
              </section>

              <section>
                <h3 className="mb-3 text-sm font-semibold">Price History (30 days)</h3>
                <div className="overflow-hidden rounded-xl border border-border">
                  <div className="max-h-72 overflow-auto">
                    <table className="min-w-full text-sm">
                      <thead className="sticky top-0 z-10 bg-muted/95 text-left text-[11px] uppercase tracking-wide text-muted-foreground backdrop-blur">
                        <tr>
                          <th className="px-3 py-2.5">Date</th>
                          <th className="px-3 py-2.5">Old Purchase</th>
                          <th className="px-3 py-2.5">New Purchase</th>
                          <th className="px-3 py-2.5">Old Selling</th>
                          <th className="px-3 py-2.5">New Selling</th>
                          <th className="px-3 py-2.5">Diff</th>
                          <th className="px-3 py-2.5">Updated By</th>
                          <th className="px-3 py-2.5">Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.history.map((h) => (
                          <tr
                            key={h.id}
                            className="border-t border-border/70 transition hover:bg-primary/5"
                          >
                            <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                              {new Date(h.changedAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                            <td className="px-3 py-2.5">{formatINR(h.oldPurchase)}</td>
                            <td className="px-3 py-2.5 font-medium">
                              {formatINR(h.newPurchase)}
                            </td>
                            <td className="px-3 py-2.5">{formatINR(h.oldSell)}</td>
                            <td className="px-3 py-2.5 font-medium">
                              {formatINR(h.newSell)}
                            </td>
                            <td
                              className={
                                h.difference >= 0
                                  ? "px-3 py-2.5 font-semibold text-success"
                                  : "px-3 py-2.5 font-semibold text-danger"
                              }
                            >
                              {h.difference >= 0 ? "+" : ""}
                              {formatINR(h.difference)}
                            </td>
                            <td className="px-3 py-2.5">{h.updatedBy}</td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                              {new Date(h.changedAt).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="mb-3 text-sm font-semibold">Price Trend (30 days)</h3>
                <div className="h-64 rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-soft)]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={detail.chart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={4} />
                      <YAxis
                        tickFormatter={(v) => formatCompact(v)}
                        tick={{ fontSize: 10 }}
                      />
                      <Tooltip formatter={(v) => formatINR(Number(v))} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="selling"
                        name="Selling Price"
                        stroke="#0F766E"
                        strokeWidth={2.5}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="purchase"
                        name="Purchase Price"
                        stroke="#F59E0B"
                        strokeWidth={2.5}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}

function Info({
  label,
  value,
  badge,
}: {
  label: string;
  value: string;
  badge?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 px-3 py-2.5">
      <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold">
        {badge ? <StatusBadge value={value} /> : value}
      </div>
    </div>
  );
}
