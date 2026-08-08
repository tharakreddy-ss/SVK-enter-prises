"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  IndianRupee,
  Mail,
  MapPin,
  Package,
  Phone,
  Receipt,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PrintActions } from "@/components/print/print-actions";
import { InvoiceDetailDrawer } from "@/components/modules/invoice-detail-drawer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCompact, formatINR } from "@/lib/mock-db/utils";
import {
  getCustomerDetail,
  getInvoiceDetail,
} from "@/services/modules.service";
import { recordCustomerPayment } from "@/lib/mock-api/sales";
import {
  COLLECTION_PAYMENT_MODES,
  type CustomerPaymentInput,
} from "@/lib/validations/customer-payment";
import type { PrintDocumentOptions } from "@/lib/print/types";
import { cn } from "@/lib/helpers";

type Detail = NonNullable<ReturnType<typeof getCustomerDetail>>;
type Purchase = Detail["purchases"][number];

type Props = {
  customerId: string;
  /** Prefix for portal links, e.g. `/super-admin` */
  basePath?: string;
};

type TabId = "purchases" | "ledger" | "payments" | "analytics";

const TABS: { id: TabId; label: string }[] = [
  { id: "purchases", label: "Purchase History" },
  { id: "ledger", label: "Ledger History" },
  { id: "payments", label: "Payment History" },
  { id: "analytics", label: "Purchase Analytics" },
];

function fmtDate(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function fmtDateTime(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function CustomerDetailModule({ customerId, basePath = "" }: Props) {
  const searchParams = useSearchParams();
  const customersHref = basePath ? `${basePath}/customers` : "/customers";
  const homeHref = basePath ? `${basePath}/dashboard` : "/dashboard";

  const [detail, setDetail] = useState(() => getCustomerDetail(customerId));
  const [activeTab, setActiveTab] = useState<TabId>("purchases");
  const [invoiceSaleId, setInvoiceSaleId] = useState<string | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [payAmount, setPayAmount] = useState(0);
  const [payMode, setPayMode] =
    useState<(typeof COLLECTION_PAYMENT_MODES)[number]>("Cash");
  const [payRemarks, setPayRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  function refresh() {
    setDetail(getCustomerDetail(customerId));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId]);

  useEffect(() => {
    if (
      searchParams.get("pay") === "1" &&
      (getCustomerDetail(customerId)?.cards.pendingAmount ?? 0) > 0
    ) {
      openPayDialog();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, customerId]);

  const customer = detail?.customer;
  const purchases = detail?.purchases ?? [];
  const ledger = detail?.ledger ?? [];
  const payments = detail?.payments ?? [];
  const cards = detail?.cards;
  const charts = detail?.charts;
  const invoice = invoiceSaleId ? getInvoiceDetail(invoiceSaleId) : null;

  function openPayDialog() {
    const pending = getCustomerDetail(customerId)?.cards.pendingAmount ?? 0;
    setPayAmount(Number(pending.toFixed(2)));
    setPayMode("Cash");
    setPayRemarks("");
    setPayOpen(true);
  }

  async function submitPayment() {
    setSaving(true);
    try {
      const payload: CustomerPaymentInput = {
        customerId,
        amount: payAmount,
        paymentMode: payMode,
        remarks: payRemarks,
      };
      const result = recordCustomerPayment(payload);
      toast.success(
        `Received ${formatINR(result.amount)}. Outstanding now ${formatINR(result.remainingOutstanding)}.`,
      );
      setPayOpen(false);
      refresh();
      setActiveTab("payments");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not record payment",
      );
    } finally {
      setSaving(false);
    }
  }

  const purchasePrintRows = useMemo(
    () =>
      purchases.map((p) => ({
        invoice: p.invoiceNumber,
        date: fmtDate(p.purchaseDate),
        material: p.materialName,
        category: p.category,
        brand: p.brand,
        qty: `${p.quantity} ${p.unit}`,
        purchase: formatINR(p.purchasePrice),
        selling: formatINR(p.sellingPrice),
        gst: `${p.gstPercent}%`,
        discount: formatINR(p.discount),
        total: formatINR(p.totalAmount),
        paid: formatINR(p.paidAmount),
        pending: formatINR(p.pendingAmount),
        status: p.paymentStatus,
        executive: p.salesExecutive,
        invoiceStatus: p.invoiceStatus,
      })),
    [purchases],
  );

  const ledgerPrintRows = useMemo(
    () =>
      ledger.map((l) => ({
        date: fmtDateTime(l.date),
        description: l.description,
        debit: l.debit ? formatINR(l.debit) : "—",
        credit: l.credit ? formatINR(l.credit) : "—",
        balance: formatINR(l.balance),
        type: l.paymentType ?? l.type,
        reference: l.referenceNumber ?? "—",
      })),
    [ledger],
  );

  const paymentPrintRows = useMemo(
    () =>
      payments.map((p) => ({
        date: fmtDateTime(p.paymentDate),
        amount: formatINR(p.amount),
        mode: p.mode,
        txn: p.transactionId,
        collectedBy: p.collectedBy,
        status: p.status,
      })),
    [payments],
  );

  if (!detail || !customer || !cards || !charts) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
        Customer not found.
      </div>
    );
  }

  const summaryPrint: PrintDocumentOptions = {
    title: "Customer Summary",
    subtitle: `${customer.name} · Profile & outstanding overview`,
    meta: [
      { label: "Customer ID", value: customer.id.toUpperCase() },
      { label: "Phone", value: customer.phone },
      { label: "Village", value: customer.village },
      { label: "GST", value: customer.gst || "—" },
      { label: "Credit Limit", value: formatINR(customer.creditLimit) },
      { label: "Outstanding", value: formatINR(customer.pendingAmount) },
      { label: "Customer Since", value: fmtDate(customer.customerSince) },
      { label: "Status", value: customer.status },
    ],
    summary: [
      { label: "Total Purchases", value: formatINR(cards.totalPurchases) },
      { label: "Total Paid", value: formatINR(cards.totalPaid) },
      { label: "Pending", value: formatINR(cards.pendingAmount) },
      { label: "Orders", value: String(cards.totalOrders) },
      { label: "Last Purchase", value: fmtDate(cards.lastPurchaseDate) },
      {
        label: "Avg Purchase",
        value: formatINR(cards.averagePurchaseValue),
      },
    ],
    sections: [
      {
        title: "Recent Purchases",
        columns: [
          { key: "invoice", header: "Invoice" },
          { key: "date", header: "Date" },
          { key: "material", header: "Material" },
          { key: "total", header: "Total", align: "right" },
          { key: "status", header: "Status" },
        ],
        rows: purchasePrintRows.slice(0, 15),
      },
    ],
  };

  const purchasePrintDoc: PrintDocumentOptions = {
    title: "Purchase History",
    subtitle: customer.name,
    sections: [
      {
        columns: [
          { key: "invoice", header: "Invoice No" },
          { key: "date", header: "Purchase Date" },
          { key: "material", header: "Material" },
          { key: "category", header: "Category" },
          { key: "brand", header: "Brand" },
          { key: "qty", header: "Quantity" },
          { key: "selling", header: "Selling Price", align: "right" },
          { key: "gst", header: "GST" },
          { key: "discount", header: "Discount", align: "right" },
          { key: "total", header: "Total", align: "right" },
          { key: "paid", header: "Paid", align: "right" },
          { key: "pending", header: "Pending", align: "right" },
          { key: "status", header: "Payment Status" },
          { key: "executive", header: "Sales Executive" },
        ],
        rows: purchasePrintRows,
      },
    ],
  };

  const ledgerPrintDoc: PrintDocumentOptions = {
    title: "Customer Ledger",
    subtitle: customer.name,
    sections: [
      {
        columns: [
          { key: "date", header: "Date & Time" },
          { key: "description", header: "Description" },
          { key: "debit", header: "Debit", align: "right" },
          { key: "credit", header: "Credit", align: "right" },
          { key: "balance", header: "Balance", align: "right" },
          { key: "type", header: "Payment Type" },
          { key: "reference", header: "Reference" },
        ],
        rows: ledgerPrintRows,
      },
    ],
  };

  const paymentPrintDoc: PrintDocumentOptions = {
    title: "Payment History",
    subtitle: customer.name,
    sections: [
      {
        columns: [
          { key: "date", header: "Payment Date & Time" },
          { key: "amount", header: "Amount", align: "right" },
          { key: "mode", header: "Mode" },
          { key: "txn", header: "Transaction ID" },
          { key: "collectedBy", header: "Collected By" },
          { key: "status", header: "Status" },
        ],
        rows: paymentPrintRows,
      },
    ],
  };

  return (
    <div className="module-page">
      <ModuleHeader
        title={customer.name}
        description="Customer profile, purchase history from Sales, ledger, and payments — single source of truth."
        breadcrumbs={[
          { label: "Dashboard", href: homeHref },
          { label: "Customers", href: customersHref },
          { label: customer.name },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href={customersHref}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            </Link>
            <Button
              size="sm"
              disabled={cards.pendingAmount <= 0}
              onClick={openPayDialog}
            >
              <Wallet className="h-4 w-4" />
              Record payment
            </Button>
            <PrintActions
              document={summaryPrint}
              excel={{
                filename: `${customer.name}-purchases`,
                columns: purchasePrintDoc.sections[0].columns,
                rows: purchasePrintRows,
              }}
              presets={[
                { label: "Print Customer Summary", document: summaryPrint },
                { label: "Print Purchase History", document: purchasePrintDoc },
                { label: "Print Ledger", document: ledgerPrintDoc },
                { label: "Print Payment History", document: paymentPrintDoc },
              ]}
            />
          </div>
        }
      />

      {/* Profile */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 card-3d card-3d-static p-5"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          <div
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-md"
            style={{ backgroundColor: customer.avatarColor }}
          >
            {getInitials(customer.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight">
                {customer.name}
              </h2>
              <StatusBadge value={customer.status} />
              <span className="rounded-lg bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                ID: {customer.id.toUpperCase()}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <Info icon={Phone} label="Phone" value={customer.phone} />
              <Info icon={Mail} label="Email" value={customer.email || "—"} />
              <Info icon={MapPin} label="Village" value={customer.village} />
              <Info
                icon={MapPin}
                label="Address"
                value={customer.address}
                className="sm:col-span-2"
              />
              <Info
                icon={Receipt}
                label="GST Number"
                value={customer.gst || "—"}
              />
              <Info
                icon={CreditCard}
                label="Credit Limit"
                value={formatINR(customer.creditLimit)}
              />
              <Info
                icon={Wallet}
                label="Current Outstanding"
                value={formatINR(customer.pendingAmount)}
                valueClassName={
                  customer.pendingAmount > 0 ? "text-warning" : "text-success"
                }
              />
              <Info
                icon={Calendar}
                label="Customer Since"
                value={fmtDate(customer.customerSince)}
              />
            </div>
          </div>
        </div>
      </motion.section>

      {/* Summary cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <SummaryCard
          label="Total Purchases"
          value={formatINR(cards.totalPurchases)}
          icon={ShoppingBag}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Total Paid"
          value={formatINR(cards.totalPaid)}
          icon={IndianRupee}
          tone="success"
          index={1}
        />
        <SummaryCard
          label="Pending Amount"
          value={formatINR(cards.pendingAmount)}
          icon={Wallet}
          tone="warning"
          index={2}
        />
        <SummaryCard
          label="Total Orders"
          value={String(cards.totalOrders)}
          icon={Package}
          tone="neutral"
          index={3}
        />
        <SummaryCard
          label="Last Purchase"
          value={fmtDate(cards.lastPurchaseDate)}
          icon={Calendar}
          tone="primary"
          index={4}
        />
        <SummaryCard
          label="Avg Purchase Value"
          value={formatINR(cards.averagePurchaseValue)}
          icon={Receipt}
          tone="success"
          index={5}
        />
      </div>

      {/* Tabs */}
      <div className="mb-4 flex flex-wrap gap-1 rounded-xl border border-border bg-muted/40 p-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition",
              activeTab === tab.id
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "purchases" ? (
        <PurchaseHistoryTable
          rows={purchases}
          onOpenInvoice={(saleId) => setInvoiceSaleId(saleId)}
        />
      ) : null}

      {activeTab === "ledger" ? <LedgerTable rows={ledger} /> : null}

      {activeTab === "payments" ? <PaymentsTable rows={payments} /> : null}

      {activeTab === "analytics" ? (
        <AnalyticsPanel charts={charts} />
      ) : null}

      <InvoiceDetailDrawer
        open={!!invoiceSaleId && !!invoice}
        invoice={invoice}
        onClose={() => setInvoiceSaleId(null)}
      />

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record payment</DialogTitle>
            <DialogDescription>
              Collect against {customer.name}&apos;s outstanding balance. Applied
              oldest invoices first.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="rounded-xl border border-border bg-muted/30 px-3 py-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Outstanding</span>
                <span className="font-semibold text-warning">
                  {formatINR(cards.pendingAmount)}
                </span>
              </div>
            </div>
            <div>
              <Label className="mb-1.5">Amount</Label>
              <Input
                type="number"
                min={0.01}
                step="0.01"
                max={cards.pendingAmount}
                value={payAmount}
                onChange={(e) =>
                  setPayAmount(Math.max(0, Number(e.target.value) || 0))
                }
              />
            </div>
            <div>
              <Label className="mb-1.5">Payment mode</Label>
              <select
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                value={payMode}
                onChange={(e) =>
                  setPayMode(
                    e.target.value as (typeof COLLECTION_PAYMENT_MODES)[number],
                  )
                }
              >
                {COLLECTION_PAYMENT_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="mb-1.5">Remarks</Label>
              <textarea
                rows={2}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                value={payRemarks}
                onChange={(e) => setPayRemarks(e.target.value)}
                placeholder="Optional note"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setPayOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={submitPayment} disabled={saving || payAmount <= 0}>
              {saving ? "Saving…" : "Collect payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Info({
  icon: Icon,
  label,
  value,
  className,
  valueClassName,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  className?: string;
  valueClassName?: string;
}) {
  return (
    <div className={cn("flex gap-2.5", className)}>
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] text-muted-foreground">{label}</div>
        <div className={cn("truncate text-sm font-medium", valueClassName)}>
          {value}
        </div>
      </div>
    </div>
  );
}

function PurchaseHistoryTable({
  rows,
  onOpenInvoice,
}: {
  rows: Purchase[];
  onOpenInvoice: (saleId: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden card-3d card-3d-static"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1400px] text-left text-sm">
          <thead className="sticky top-0 z-10 bg-muted/90 text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
            <tr>
              {[
                "Invoice No",
                "Purchase Date",
                "Material Name",
                "Category",
                "Brand",
                "Quantity",
                "Unit",
                "Purchase Price",
                "Selling Price",
                "GST",
                "Discount",
                "Total Amount",
                "Paid",
                "Pending",
                "Payment Status",
                "Sales Executive",
                "Invoice Status",
              ].map((h) => (
                <th key={h} className="whitespace-nowrap px-3 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={17}
                  className="px-3 py-10 text-center text-muted-foreground"
                >
                  No purchases yet. Sales created for this customer will appear
                  here automatically.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.saleId}
                  className="cursor-pointer border-t border-border transition hover:bg-muted/40"
                  onClick={() => onOpenInvoice(row.saleId)}
                >
                  <td className="px-3 py-2.5 font-mono text-xs font-medium text-primary">
                    {row.invoiceNumber}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    {fmtDate(row.purchaseDate)}
                  </td>
                  <td className="px-3 py-2.5 font-medium">{row.materialName}</td>
                  <td className="px-3 py-2.5">{row.category}</td>
                  <td className="px-3 py-2.5">{row.brand}</td>
                  <td className="px-3 py-2.5">{row.quantity}</td>
                  <td className="px-3 py-2.5">{row.unit}</td>
                  <td className="px-3 py-2.5">{formatINR(row.purchasePrice)}</td>
                  <td className="px-3 py-2.5">{formatINR(row.sellingPrice)}</td>
                  <td className="px-3 py-2.5">{row.gstPercent}%</td>
                  <td className="px-3 py-2.5">{formatINR(row.discount)}</td>
                  <td className="px-3 py-2.5 font-medium">
                    {formatINR(row.totalAmount)}
                  </td>
                  <td className="px-3 py-2.5 text-success">
                    {formatINR(row.paidAmount)}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-2.5",
                      row.pendingAmount > 0 && "text-warning",
                    )}
                  >
                    {formatINR(row.pendingAmount)}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge value={row.paymentStatus} />
                  </td>
                  <td className="px-3 py-2.5">{row.salesExecutive}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[11px] font-medium",
                        row.invoiceStatus === "Completed"
                          ? "bg-green-50 text-success dark:bg-green-950/40"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-950/40",
                      )}
                    >
                      {row.invoiceStatus}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function LedgerTable({ rows }: { rows: Detail["ledger"] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden card-3d card-3d-static"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="sticky top-0 z-10 bg-muted/90 text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
            <tr>
              {[
                "Date & Time",
                "Description",
                "Debit",
                "Credit",
                "Balance",
                "Payment Type",
                "Reference Number",
              ].map((h) => (
                <th key={h} className="px-3 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-10 text-center text-sm text-muted-foreground"
                >
                  No ledger transactions yet for this customer.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-border hover:bg-muted/40"
                >
                  <td className="whitespace-nowrap px-3 py-2.5">
                    {fmtDateTime(row.date)}
                  </td>
                  <td className="px-3 py-2.5">{row.description}</td>
                  <td className="px-3 py-2.5">
                    {row.debit ? formatINR(row.debit) : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-success">
                    {row.credit ? formatINR(row.credit) : "—"}
                  </td>
                  <td className="px-3 py-2.5 font-medium">
                    {formatINR(row.balance)}
                  </td>
                  <td className="px-3 py-2.5">{row.paymentType ?? row.type}</td>
                  <td className="px-3 py-2.5 font-mono text-xs">
                    {row.referenceNumber ?? "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function PaymentsTable({ rows }: { rows: Detail["payments"] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden card-3d card-3d-static"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="sticky top-0 z-10 bg-muted/90 text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
            <tr>
              {[
                "Payment Date & Time",
                "Amount",
                "Mode",
                "Transaction ID",
                "Collected By",
                "Status",
              ].map((h) => (
                <th key={h} className="px-3 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-10 text-center text-sm text-muted-foreground"
                >
                  No payments recorded yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-border hover:bg-muted/40"
                >
                  <td className="whitespace-nowrap px-3 py-2.5">
                    {fmtDateTime(row.paymentDate)}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-success">
                    {formatINR(row.amount)}
                  </td>
                  <td className="px-3 py-2.5">{row.mode}</td>
                  <td className="px-3 py-2.5 font-mono text-xs">
                    {row.transactionId}
                  </td>
                  <td className="px-3 py-2.5">{row.collectedBy}</td>
                  <td className="px-3 py-2.5">
                    <StatusBadge value={row.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

function AnalyticsPanel({ charts }: { charts: Detail["charts"] }) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <ChartCard title="Monthly Purchase Trend">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={charts.monthlyTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => formatCompact(Number(v))} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => formatINR(Number(v))} />
            <Legend />
            <Line
              type="monotone"
              dataKey="purchase"
              name="Purchases"
              stroke="#0F766E"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="paid"
              name="Paid"
              stroke="#16A34A"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Category Wise Purchases">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={charts.categoryWise}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => formatCompact(Number(v))} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => formatINR(Number(v))} />
            <Bar dataKey="value" name="Amount" fill="#0F766E" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Payment Status">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={charts.paymentStatus}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
            >
              {charts.paymentStatus.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Outstanding Trend">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={charts.outstandingTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => formatCompact(Number(v))} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => formatINR(Number(v))} />
            <Line
              type="monotone"
              dataKey="outstanding"
              name="Outstanding"
              stroke="#F59E0B"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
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
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.25 } }}
      className="card-3d card-3d-static p-4"
    >
      <h3 className="mb-3 text-sm font-semibold tracking-tight">{title}</h3>
      <div className="h-64 w-full">{children}</div>
    </motion.div>
  );
}
