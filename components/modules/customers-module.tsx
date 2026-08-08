"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Eye,
  IndianRupee,
  Pencil,
  Plus,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { ZodError } from "zod";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { EnterpriseTable } from "@/components/tables/enterprise-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PrintActions } from "@/components/print/print-actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/mock-db/utils";
import {
  createCustomer,
  refreshCustomersModuleData,
  updateCustomer,
} from "@/lib/mock-api/customers";
import {
  CUSTOMER_STATUSES,
  type CustomerCreateInput,
} from "@/lib/validations/customer";
import type { getCustomersModuleData } from "@/services/modules.service";
import type { Customer } from "@/types/dashboard";

type ModuleData = ReturnType<typeof getCustomersModuleData>;

type Props = {
  data: ModuleData;
  /** Prefix for portal links, e.g. `/super-admin` */
  basePath?: string;
};

const STATUS_OPTIONS = ["All", "Active", "Inactive", "Credit Hold"] as const;

const emptyForm: CustomerCreateInput = {
  name: "",
  phone: "",
  village: "",
  gst: "",
  address: "",
  email: "",
  creditLimit: 100000,
  status: "Active",
};

function zodMessage(error: unknown) {
  if (error instanceof ZodError) {
    return error.issues[0]?.message ?? "Invalid input";
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}

export function CustomersModule({ data: initial, basePath = "" }: Props) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CustomerCreateInput>(emptyForm);
  const [saving, setSaving] = useState(false);

  const home = basePath ? `${basePath}/dashboard` : "/dashboard";
  const customersBase = basePath ? `${basePath}/customers` : "/customers";

  function refresh() {
    setData(refreshCustomersModuleData());
  }

  useEffect(() => {
    setData(initial);
  }, [initial]);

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

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(row: Customer) {
    setEditingId(row.id);
    setForm({
      name: row.name,
      phone: row.phone,
      village: row.village,
      gst: row.gst,
      address: row.address,
      email: row.email,
      creditLimit: row.creditLimit,
      status: row.status,
    });
    setDialogOpen(true);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        updateCustomer(editingId, form);
        toast.success("Customer updated");
      } else {
        createCustomer(form);
        toast.success("Customer added");
      }
      refresh();
      setDialogOpen(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (error) {
      toast.error(zodMessage(error));
    } finally {
      setSaving(false);
    }
  }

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
          <span className="text-warning">{formatINR(row.pendingAmount)}</span>
        ),
      },
      {
        key: "lastPaymentDate",
        header: "Last Payment",
        sortable: true,
        sortValue: (row: Customer) => row.lastPaymentDate || "",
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
        className: "w-[1%] whitespace-nowrap text-right align-middle",
        render: (row: Customer) => (
          <div
            className="ml-auto inline-flex h-8 items-center justify-end gap-0.5"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 min-w-[4.25rem] px-2"
              onClick={() => openEdit(row)}
            >
              <Pencil className="h-3.5 w-3.5 shrink-0" />
              Edit
            </Button>
            <Link
              href={`${customersBase}/${row.id}`}
              className="inline-flex h-8 min-w-[4.25rem] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100/90 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Eye className="h-3.5 w-3.5 shrink-0" />
              View
            </Link>
            {row.pendingAmount > 0 ? (
              <Link
                href={`${customersBase}/${row.id}?pay=1`}
                className="inline-flex h-8 min-w-[5.25rem] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium text-primary transition hover:bg-primary/10"
              >
                <Wallet className="h-3.5 w-3.5 shrink-0" />
                Collect
              </Link>
            ) : (
              <span
                className="inline-block h-8 min-w-[5.25rem]"
                aria-hidden
              />
            )}
          </div>
        ),
      },
    ],
    [customersBase],
  );

  return (
    <div className="module-page">
      <ModuleHeader
        title="Customers"
        description="Customer master, credit limits, and payment tracking"
        breadcrumbs={[
          { label: "Dashboard", href: home },
          { label: "Customers" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" />
              Add Customer
            </Button>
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
                      {
                        key: "purchased",
                        header: "Total Purchase",
                        align: "right",
                      },
                      { key: "paid", header: "Paid", align: "right" },
                      { key: "pending", header: "Pending", align: "right" },
                      { key: "status", header: "Status" },
                    ],
                    rows: printRows,
                  },
                ],
              }}
            />
          </div>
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
        onRowClick={(row) => router.push(`${customersBase}/${row.id}`)}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <form onSubmit={handleSave}>
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Edit Customer" : "Add Customer"}
              </DialogTitle>
              <DialogDescription>
                Master record used for place order, ledger, and collections.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label className="mb-1.5">Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label className="mb-1.5">Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                    })
                  }
                  inputMode="numeric"
                  required
                />
              </div>
              <div>
                <Label className="mb-1.5">Village</Label>
                <Input
                  value={form.village}
                  onChange={(e) =>
                    setForm({ ...form, village: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label className="mb-1.5">GST (optional)</Label>
                <Input
                  value={form.gst ?? ""}
                  onChange={(e) => setForm({ ...form, gst: e.target.value })}
                />
              </div>
              <div>
                <Label className="mb-1.5">Email (optional)</Label>
                <Input
                  value={form.email ?? ""}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <Label className="mb-1.5">Credit limit</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.creditLimit}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      creditLimit: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </div>
              <div>
                <Label className="mb-1.5">Status</Label>
                <select
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target
                        .value as (typeof CUSTOMER_STATUSES)[number],
                    })
                  }
                >
                  {CUSTOMER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <Label className="mb-1.5">Address (optional)</Label>
                <Input
                  value={form.address ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : editingId ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
