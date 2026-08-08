"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  CalendarDays,
  CalendarRange,
  Eye,
  Plus,
  Printer,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { EnterpriseTable } from "@/components/tables/enterprise-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { PrintActions } from "@/components/print/print-actions";
import { InvoiceDetailDrawer } from "@/components/modules/invoice-detail-drawer";
import { formatINR } from "@/lib/mock-db/utils";
import {
  getInvoiceDetail,
  saleGst,
  saleTotal,
  type getSalesModuleData,
} from "@/services/modules.service";
import { printDocument } from "@/lib/print/print";
import type { Sale } from "@/types/dashboard";

export type EnrichedSale = Sale & {
  customerName: string;
  materialName: string;
};

type SalesModuleData = {
  cards: ReturnType<typeof getSalesModuleData>["cards"];
  sales: EnrichedSale[];
};

type Props = {
  data: SalesModuleData;
  /** Prefix for portal links, e.g. `/super-admin` */
  basePath?: string;
};

const STATUS_OPTIONS = ["All", "Paid", "Partial", "Unpaid"] as const;

export function SalesModule({ data, basePath = "" }: Props) {
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [viewSaleId, setViewSaleId] = useState<string | null>(null);
  const home = basePath ? `${basePath}/dashboard` : "/dashboard";
  const placeOrderHref = basePath ? `${basePath}/place-order` : "/place-order";

  const filteredSales = useMemo(() => {
    if (statusFilter === "All") return data.sales;
    return data.sales.filter((s) => s.status === statusFilter);
  }, [data.sales, statusFilter]);

  const viewingInvoice = useMemo(
    () => (viewSaleId ? getInvoiceDetail(viewSaleId) : null),
    [viewSaleId],
  );

  function handleView(row: EnrichedSale) {
    const invoice = getInvoiceDetail(row.id);
    if (!invoice) {
      toast.error("Invoice details not found");
      return;
    }
    setViewSaleId(row.id);
  }

  function handlePrint(row: EnrichedSale) {
    const invoice = getInvoiceDetail(row.id);
    if (!invoice) {
      toast.error("Invoice details not found");
      return;
    }
    const ok = printDocument({
      title: `Invoice ${invoice.invoiceNumber}`,
      subtitle: "Sales invoice",
      meta: [
        { label: "Customer", value: invoice.customer.name },
        {
          label: "Date",
          value: new Date(invoice.date).toLocaleDateString("en-IN"),
        },
        { label: "Status", value: invoice.status },
        { label: "Payment Mode", value: invoice.paymentMode },
      ],
      summary: [
        { label: "Grand Total", value: formatINR(invoice.totals.grandTotal) },
        { label: "Paid", value: formatINR(invoice.totals.paid) },
        { label: "Pending", value: formatINR(invoice.totals.pending) },
      ],
      sections: [
        {
          title: "Line Items",
          columns: [
            { key: "material", header: "Material" },
            { key: "qty", header: "Qty", align: "right" },
            { key: "rate", header: "Rate", align: "right" },
            { key: "total", header: "Total", align: "right" },
          ],
          rows: invoice.lines.map((l) => ({
            material: l.materialName,
            qty: l.quantity,
            rate: formatINR(l.unitPrice),
            total: formatINR(l.lineTotal),
          })),
        },
      ],
    });
    if (!ok) {
      toast.error("Could not open print dialog. Check browser popup settings.");
    }
  }

  const columns = useMemo(
    () => [
      {
        key: "invoice",
        header: "Invoice",
        sortable: true,
        sortValue: (row: EnrichedSale) => row.invoiceNumber,
        render: (row: EnrichedSale) => (
          <span className="font-mono text-xs font-medium text-primary">
            {row.invoiceNumber}
          </span>
        ),
      },
      {
        key: "customer",
        header: "Customer",
        sortable: true,
        sortValue: (row: EnrichedSale) => row.customerName,
        render: (row: EnrichedSale) => (
          <span className="font-medium">{row.customerName}</span>
        ),
      },
      {
        key: "material",
        header: "Material",
        sortable: true,
        sortValue: (row: EnrichedSale) => row.materialName,
        render: (row: EnrichedSale) => row.materialName,
      },
      {
        key: "qty",
        header: "Qty",
        sortable: true,
        sortValue: (row: EnrichedSale) => row.quantity,
        render: (row: EnrichedSale) => row.quantity,
      },
      {
        key: "rate",
        header: "Rate",
        sortable: true,
        sortValue: (row: EnrichedSale) => row.sellingPrice,
        render: (row: EnrichedSale) => formatINR(row.sellingPrice),
      },
      {
        key: "gst",
        header: "GST",
        render: (row: EnrichedSale) => formatINR(saleGst(row)),
      },
      {
        key: "total",
        header: "Total",
        sortable: true,
        sortValue: (row: EnrichedSale) => saleTotal(row),
        render: (row: EnrichedSale) => formatINR(saleTotal(row)),
      },
      {
        key: "paid",
        header: "Paid",
        sortable: true,
        sortValue: (row: EnrichedSale) => row.paid,
        render: (row: EnrichedSale) => (
          <span className="text-success">{formatINR(row.paid)}</span>
        ),
      },
      {
        key: "pending",
        header: "Pending",
        sortable: true,
        sortValue: (row: EnrichedSale) => row.pending,
        render: (row: EnrichedSale) => (
          <span className={row.pending > 0 ? "text-warning" : ""}>
            {formatINR(row.pending)}
          </span>
        ),
      },
      {
        key: "status",
        header: "Status",
        render: (row: EnrichedSale) => <StatusBadge value={row.status} />,
      },
      {
        key: "date",
        header: "Date",
        sortable: true,
        sortValue: (row: EnrichedSale) => row.date,
        render: (row: EnrichedSale) =>
          new Date(row.date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
      },
      {
        key: "actions",
        header: "Actions",
        className: "text-right whitespace-nowrap",
        render: (row: EnrichedSale) => (
          <div
            className="flex items-center justify-end gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <Button variant="ghost" size="sm" onClick={() => handleView(row)}>
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
            <Button variant="ghost" size="sm" onClick={() => handlePrint(row)}>
              <Printer className="h-3.5 w-3.5" />
              Print
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="module-page">
      <ModuleHeader
        title="Sales"
        description="Invoices, collections, and revenue tracking"
        breadcrumbs={[
          { label: "Dashboard", href: home },
          { label: "Sales" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href={placeOrderHref}>
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" />
                Place Order
              </Button>
            </Link>
            <PrintActions
              document={{
                title: "Sales Report",
                subtitle: "Invoice register",
                summary: [
                  { label: "Today", value: formatINR(data.cards.today) },
                  { label: "Weekly", value: formatINR(data.cards.weekly) },
                  { label: "Monthly", value: formatINR(data.cards.monthly) },
                  { label: "Revenue", value: formatINR(data.cards.revenue) },
                  { label: "Profit", value: formatINR(data.cards.profit) },
                  { label: "Orders", value: String(data.cards.orders) },
                ],
                sections: [
                  {
                    columns: [
                      { key: "invoice", header: "Invoice" },
                      { key: "customer", header: "Customer" },
                      { key: "material", header: "Material" },
                      { key: "qty", header: "Qty", align: "right" },
                      { key: "total", header: "Total", align: "right" },
                      { key: "status", header: "Status" },
                    ],
                    rows: filteredSales.map((s) => ({
                      invoice: s.invoiceNumber,
                      customer: s.customerName,
                      material: s.materialName,
                      qty: s.quantity,
                      total: formatINR(saleTotal(s)),
                      status: s.status,
                    })),
                  },
                ],
              }}
            />
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <SummaryCard
          label="Today's Sales"
          value={formatINR(data.cards.today)}
          icon={Calendar}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Weekly"
          value={formatINR(data.cards.weekly)}
          icon={CalendarDays}
          tone="success"
          index={1}
        />
        <SummaryCard
          label="Monthly"
          value={formatINR(data.cards.monthly)}
          icon={CalendarRange}
          tone="neutral"
          index={2}
        />
        <SummaryCard
          label="Total Revenue"
          value={formatINR(data.cards.revenue)}
          hint={`${data.cards.orders} orders`}
          icon={TrendingUp}
          tone="warning"
          index={3}
        />
        <SummaryCard
          label="Profit"
          value={formatINR(data.cards.profit)}
          icon={Wallet}
          tone="success"
          index={4}
        />
      </div>

      <EnterpriseTable
        rows={filteredSales}
        columns={columns}
        rowKey={(row) => row.id}
        searchPlaceholder="Search invoice, customer, material…"
        searchFn={(row, q) =>
          [row.invoiceNumber, row.customerName, row.materialName]
            .join(" ")
            .toLowerCase()
            .includes(q)
        }
        filters={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All statuses" : s}
              </option>
            ))}
          </select>
        }
      />

      <InvoiceDetailDrawer
        open={Boolean(viewSaleId && viewingInvoice)}
        invoice={viewingInvoice}
        onClose={() => setViewSaleId(null)}
      />
    </div>
  );
}
