"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Eye,
  IndianRupee,
  UserCheck,
  Users,
} from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { EnterpriseTable } from "@/components/tables/enterprise-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { PrintActions } from "@/components/print/print-actions";
import { formatINR } from "@/lib/mock-db/utils";
import type { getCustomersModuleData } from "@/services/modules.service";
import type { Customer } from "@/types/dashboard";

type Props = {
  data: ReturnType<typeof getCustomersModuleData>;
};

const STATUS_OPTIONS = ["All", "Active", "Inactive", "Credit Hold"] as const;

export function CustomersModule({ data }: Props) {
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const filteredCustomers = useMemo(() => {
    if (statusFilter === "All") return data.customers;
    return data.customers.filter((c) => c.status === statusFilter);
  }, [data.customers, statusFilter]);

  const printRows = useMemo(
    () =>
      filteredCustomers.map((c) => ({
        name: c.name,
        phone: c.phone,
        village: c.village,
        gst: c.gst || "—",
        purchased: formatINR(c.totalPurchased),
        paid: formatINR(c.paidAmount),
        pending: formatINR(c.pendingAmount),
        status: c.status,
      })),
    [filteredCustomers],
  );
  const columns = useMemo(
    () => [
      {
        key: "name",
        header: "Name",
        sortable: true,
        sortValue: (row: Customer) => row.name,
        render: (row: Customer) => (
          <span className="font-medium text-foreground">{row.name}</span>
        ),
      },
      {
        key: "phone",
        header: "Phone",
        render: (row: Customer) => (
          <span className="text-muted-foreground">{row.phone}</span>
        ),
      },
      {
        key: "village",
        header: "Village",
        sortable: true,
        sortValue: (row: Customer) => row.village,
        render: (row: Customer) => row.village,
      },
      {
        key: "gst",
        header: "GST",
        render: (row: Customer) => (
          <span className="font-mono text-xs">{row.gst || "—"}</span>
        ),
      },
      {
        key: "totalPurchased",
        header: "Total Purchase",
        sortable: true,
        sortValue: (row: Customer) => row.totalPurchased,
        render: (row: Customer) => formatINR(row.totalPurchased),
      },
      {
        key: "paidAmount",
        header: "Paid",
        sortable: true,
        sortValue: (row: Customer) => row.paidAmount,
        render: (row: Customer) => (
          <span className="text-success">{formatINR(row.paidAmount)}</span>
        ),
      },
      {
        key: "pendingAmount",
        header: "Pending",
        sortable: true,
        sortValue: (row: Customer) => row.pendingAmount,
        render: (row: Customer) => (
          <span className={row.pendingAmount > 0 ? "text-warning" : ""}>
            {formatINR(row.pendingAmount)}
          </span>
        ),
      },
      {
        key: "lastPaymentDate",
        header: "Last Payment",
        sortable: true,
        sortValue: (row: Customer) => row.lastPaymentDate,
        render: (row: Customer) =>
          row.lastPaymentDate
            ? new Date(row.lastPaymentDate).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "—",
      },
      {
        key: "status",
        header: "Status",
        render: (row: Customer) => <StatusBadge value={row.status} />,
      },
      {
        key: "actions",
        header: "Actions",
        className: "text-right",
        render: (row: Customer) => (
          <Link href={`/customers/${row.id}`} onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="sm">
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
          </Link>
        ),
      },
    ],
    [],
  );

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <ModuleHeader
        title="Customers"
        description="Customer master, credit limits, and payment tracking"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Customers" },
        ]}
        actions={
          <PrintActions
            document={{
              title: "Customer Details",
              subtitle: "Customer master list",
              summary: [
                { label: "Total Customers", value: String(data.cards.total) },
                { label: "Active", value: String(data.cards.active) },
                { label: "Pending", value: formatINR(data.cards.pending) },
                { label: "Credit Accounts", value: String(data.cards.credit) },
              ],
              sections: [
                {
                  columns: [
                    { key: "name", header: "Name" },
                    { key: "phone", header: "Phone" },
                    { key: "village", header: "Village" },
                    { key: "gst", header: "GST" },
                    { key: "purchased", header: "Total Purchase", align: "right" },
                    { key: "paid", header: "Paid", align: "right" },
                    { key: "pending", header: "Pending", align: "right" },
                    { key: "status", header: "Status" },
                  ],
                  rows: printRows,
                },
              ],
            }}
          />
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Customers"
          value={String(data.cards.total)}
          icon={Users}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Active"
          value={String(data.cards.active)}
          icon={UserCheck}
          tone="success"
          index={1}
        />
        <SummaryCard
          label="Pending Payments"
          value={formatINR(data.cards.pending)}
          icon={IndianRupee}
          tone="warning"
          index={2}
        />
        <SummaryCard
          label="Credit Customers"
          value={String(data.cards.credit)}
          hint="Outstanding or on credit hold"
          icon={CreditCard}
          tone="danger"
          index={3}
        />
      </div>

      <EnterpriseTable
        rows={filteredCustomers}
        columns={columns}
        rowKey={(row) => row.id}
        searchPlaceholder="Search by name, phone, village, GST…"
        searchFn={(row, q) =>
          [row.name, row.phone, row.village, row.gst, row.email]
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
    </div>
  );
}
