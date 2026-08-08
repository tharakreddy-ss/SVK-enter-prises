"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Printer, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatINR } from "@/lib/mock-db/utils";
import { printDocument } from "@/lib/print/print";
import type { getInvoiceDetail } from "@/services/modules.service";

type Invoice = NonNullable<ReturnType<typeof getInvoiceDetail>>;

type Props = {
  open: boolean;
  invoice: Invoice | null;
  onClose: () => void;
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function InvoiceDetailDrawer({ open, invoice, onClose }: Props) {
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

  function handlePrint() {
    if (!invoice) return;
    const ok = printDocument({
      title: `Invoice ${invoice.invoiceNumber}`,
      subtitle: "Tax Invoice / Bill of Supply",
      meta: [
        { label: "Customer", value: invoice.customer.name },
        { label: "Phone", value: invoice.customer.phone },
        { label: "GSTIN", value: invoice.customer.gst || "—" },
        { label: "Invoice Date", value: fmtDate(invoice.date) },
        { label: "Payment Mode", value: invoice.paymentMode },
        { label: "Status", value: invoice.status },
      ],
      summary: [
        { label: "Taxable", value: formatINR(invoice.totals.taxable) },
        { label: "GST", value: formatINR(invoice.totals.gstTotal) },
        { label: "Discount", value: formatINR(invoice.totals.discountTotal) },
        { label: "Grand Total", value: formatINR(invoice.totals.grandTotal) },
        { label: "Paid", value: formatINR(invoice.totals.paid) },
        { label: "Pending", value: formatINR(invoice.totals.pending) },
      ],
      sections: [
        {
          title: "Purchased Materials",
          columns: [
            { key: "material", header: "Material" },
            { key: "qty", header: "Qty", align: "right" },
            { key: "unit", header: "Unit" },
            { key: "rate", header: "Unit Price", align: "right" },
            { key: "gst", header: "GST", align: "right" },
            { key: "discount", header: "Discount", align: "right" },
            { key: "total", header: "Total", align: "right" },
          ],
          rows: invoice.lines.map((l) => ({
            material: l.materialName,
            qty: l.quantity,
            unit: l.unit,
            rate: formatINR(l.unitPrice),
            gst: `${l.gstPercent}%`,
            discount: formatINR(l.discount),
            total: formatINR(l.lineTotal),
          })),
        },
      ],
      prefaceHtml: invoice.remarks
        ? `<p style="margin:0 0 12px;color:#64748b"><strong>Remarks:</strong> ${invoice.remarks}</p>`
        : undefined,
    });
    if (!ok) {
      toast.error("Could not open print dialog. Check browser popup settings.");
    }
  }

  return (
    <AnimatePresence>
      {open && invoice ? (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[42vw] min-w-[360px] flex-col border-l border-border bg-card shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <div className="font-mono text-xs text-primary">
                  {invoice.invoiceNumber}
                </div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Invoice Details
                </h2>
                <p className="text-sm text-muted-foreground">
                  {fmtDate(invoice.date)} · {invoice.paymentMode}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  <Printer className="h-3.5 w-3.5" />
                  Print Invoice
                </Button>
                <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
              <section className="rounded-xl border border-border bg-muted/30 p-4">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Customer Details
                </h3>
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                  <Field label="Name" value={invoice.customer.name} />
                  <Field label="Phone" value={invoice.customer.phone} />
                  <Field label="Village" value={invoice.customer.village} />
                  <Field label="GST" value={invoice.customer.gst || "—"} />
                  <Field
                    label="Address"
                    value={invoice.customer.address}
                    className="sm:col-span-2"
                  />
                </div>
              </section>

              <section>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Purchased Materials
                </h3>
                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="bg-muted/50 text-xs text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 font-medium">Material</th>
                        <th className="px-3 py-2 font-medium">Qty</th>
                        <th className="px-3 py-2 font-medium">Unit Price</th>
                        <th className="px-3 py-2 font-medium">GST</th>
                        <th className="px-3 py-2 font-medium">Discount</th>
                        <th className="px-3 py-2 font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoice.lines.map((l) => (
                        <tr key={l.saleId} className="border-t border-border">
                          <td className="px-3 py-2">
                            <div className="font-medium">{l.materialName}</div>
                            <div className="text-xs text-muted-foreground">
                              {l.brand} · {l.category}
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            {l.quantity} {l.unit}
                          </td>
                          <td className="px-3 py-2">{formatINR(l.unitPrice)}</td>
                          <td className="px-3 py-2">{l.gstPercent}%</td>
                          <td className="px-3 py-2">{formatINR(l.discount)}</td>
                          <td className="px-3 py-2 font-medium">
                            {formatINR(l.lineTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border p-4 text-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-muted-foreground">Payment Status</span>
                    <StatusBadge value={invoice.status} />
                  </div>
                  <Field label="Payment Mode" value={invoice.paymentMode} />
                  <Field label="Sales Executive" value={invoice.salesExecutive} />
                  <Field label="Remarks" value={invoice.remarks || "—"} />
                </div>
                <div className="rounded-xl border border-border bg-primary/5 p-4 text-sm">
                  <Row label="Taxable" value={formatINR(invoice.totals.taxable)} />
                  <Row label="GST" value={formatINR(invoice.totals.gstTotal)} />
                  <Row
                    label="Discount"
                    value={formatINR(invoice.totals.discountTotal)}
                  />
                  <Row
                    label="Grand Total"
                    value={formatINR(invoice.totals.grandTotal)}
                    strong
                  />
                  <Row label="Paid" value={formatINR(invoice.totals.paid)} />
                  <Row
                    label="Pending"
                    value={formatINR(invoice.totals.pending)}
                  />
                </div>
              </section>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}

function Field({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}

function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/60 py-1.5 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "text-base font-semibold text-primary" : "font-medium"}>
        {value}
      </span>
    </div>
  );
}
