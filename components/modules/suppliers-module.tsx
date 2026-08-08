"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  PackagePlus,
  Plus,
  Truck,
  UserCheck,
  Warehouse,
} from "lucide-react";
import { toast } from "sonner";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { EnterpriseTable } from "@/components/tables/enterprise-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";
import {
  createSupplier,
  createSupplierOrder,
  receiveSupplierOrder,
} from "@/lib/mock-api/suppliers";
import { getSuppliersModuleData } from "@/services/modules.service";
import type { Supplier } from "@/types/dashboard";

type ModuleData = ReturnType<typeof getSuppliersModuleData>;
type SupplierRow = ModuleData["suppliers"][number];
type OrderRow = ModuleData["orders"][number];
type ReceivedRow = ModuleData["received"][number];
type Tab = "suppliers" | "received" | "orders";

type Props = {
  data: ModuleData;
  /** Prefix for portal links, e.g. `/super-admin` */
  basePath?: string;
};

const TABS: { id: Tab; label: string }[] = [
  { id: "suppliers", label: "All Suppliers" },
  { id: "received", label: "Received Stock" },
  { id: "orders", label: "Order Materials" },
];

const emptySupplierForm = {
  name: "",
  phone: "",
  email: "",
  gst: "",
  address: "",
  contactPerson: "",
  status: "Active" as "Active" | "Inactive",
  notes: "",
};

export function SuppliersModule({ data: initial, basePath = "" }: Props) {
  const home = basePath ? `${basePath}/dashboard` : "/dashboard";
  const [moduleData, setModuleData] = useState(initial);
  const [tab, setTab] = useState<Tab>("suppliers");
  const [addOpen, setAddOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [supplierForm, setSupplierForm] = useState(emptySupplierForm);
  const [orderForm, setOrderForm] = useState({
    supplierId: "",
    materialId: "",
    quantity: "",
    unitPrice: "",
    notes: "",
    markReceived: false,
  });

  function refresh() {
    setModuleData(getSuppliersModuleData());
  }

  const selectedMaterial = moduleData.materials.find(
    (m) => m.id === orderForm.materialId,
  );

  const orderTotal =
    Number(orderForm.quantity || 0) * Number(orderForm.unitPrice || 0);

  const supplierColumns = useMemo(
    () => [
      {
        key: "name",
        header: "Supplier",
        sortable: true,
        sortValue: (row: SupplierRow) => row.name,
        render: (row: SupplierRow) => (
          <div className="flex items-center gap-3">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: row.avatarColor }}
            >
              {row.name.charAt(0)}
            </span>
            <span>
              <span className="block font-medium text-foreground">
                {row.name}
              </span>
              <span className="block text-[11px] text-muted-foreground">
                {row.contactPerson}
              </span>
            </span>
          </div>
        ),
      },
      {
        key: "phone",
        header: "Phone",
        render: (row: SupplierRow) => (
          <span className="text-muted-foreground">{row.phone}</span>
        ),
      },
      {
        key: "email",
        header: "Email",
        render: (row: SupplierRow) => (
          <span className="truncate text-muted-foreground">
            {row.email || "—"}
          </span>
        ),
      },
      {
        key: "gst",
        header: "GST",
        render: (row: SupplierRow) => (
          <span className="font-mono text-xs">{row.gst || "—"}</span>
        ),
      },
      {
        key: "address",
        header: "Address",
        render: (row: SupplierRow) => (
          <span className="line-clamp-1 max-w-[220px] text-muted-foreground">
            {row.address}
          </span>
        ),
      },
      {
        key: "materialsCount",
        header: "Materials",
        sortable: true,
        sortValue: (row: SupplierRow) => row.materialsCount,
        render: (row: SupplierRow) => row.materialsCount,
      },
      {
        key: "orderCount",
        header: "Orders",
        sortable: true,
        sortValue: (row: SupplierRow) => row.orderCount,
        render: (row: SupplierRow) => row.orderCount,
      },
      {
        key: "totalOrdered",
        header: "Ordered Value",
        sortable: true,
        sortValue: (row: SupplierRow) => row.totalOrdered,
        render: (row: SupplierRow) => formatINR(row.totalOrdered),
      },
      {
        key: "status",
        header: "Status",
        render: (row: SupplierRow) => <StatusBadge value={row.status} />,
      },
    ],
    [],
  );

  const receivedColumns = useMemo(
    () => [
      {
        key: "receiptNumber",
        header: "GRN",
        sortable: true,
        sortValue: (row: ReceivedRow) => row.receiptNumber,
        render: (row: ReceivedRow) => (
          <span className="font-medium">{row.receiptNumber}</span>
        ),
      },
      {
        key: "orderNumber",
        header: "PO",
        render: (row: ReceivedRow) => row.orderNumber,
      },
      {
        key: "supplierName",
        header: "Supplier",
        sortable: true,
        sortValue: (row: ReceivedRow) => row.supplierName,
        render: (row: ReceivedRow) => row.supplierName,
      },
      {
        key: "materialName",
        header: "Material",
        sortable: true,
        sortValue: (row: ReceivedRow) => row.materialName,
        render: (row: ReceivedRow) => row.materialName,
      },
      {
        key: "quantity",
        header: "Qty",
        sortable: true,
        sortValue: (row: ReceivedRow) => row.quantity,
        render: (row: ReceivedRow) =>
          `${row.quantity.toLocaleString("en-IN")} ${row.materialUnit}`,
      },
      {
        key: "unitPrice",
        header: "Unit Price",
        sortable: true,
        sortValue: (row: ReceivedRow) => row.unitPrice,
        render: (row: ReceivedRow) => formatINR(row.unitPrice),
      },
      {
        key: "totalAmount",
        header: "Total",
        sortable: true,
        sortValue: (row: ReceivedRow) => row.totalAmount,
        render: (row: ReceivedRow) => (
          <span className="font-medium">{formatINR(row.totalAmount)}</span>
        ),
      },
      {
        key: "receivedAt",
        header: "Received",
        sortable: true,
        sortValue: (row: ReceivedRow) => row.receivedAt,
        render: (row: ReceivedRow) =>
          new Date(row.receivedAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
      },
      {
        key: "receivedBy",
        header: "By",
        render: (row: ReceivedRow) => (
          <span className="text-muted-foreground">{row.receivedBy}</span>
        ),
      },
    ],
    [],
  );

  const orderColumns = useMemo(
    () => [
      {
        key: "orderNumber",
        header: "PO",
        sortable: true,
        sortValue: (row: OrderRow) => row.orderNumber,
        render: (row: OrderRow) => (
          <span className="font-medium">{row.orderNumber}</span>
        ),
      },
      {
        key: "supplierName",
        header: "Supplier",
        sortable: true,
        sortValue: (row: OrderRow) => row.supplierName,
        render: (row: OrderRow) => row.supplierName,
      },
      {
        key: "materialName",
        header: "Material",
        sortable: true,
        sortValue: (row: OrderRow) => row.materialName,
        render: (row: OrderRow) => (
          <span>
            <span className="block">{row.materialName}</span>
            <span className="block text-[11px] text-muted-foreground">
              {row.materialCategory}
            </span>
          </span>
        ),
      },
      {
        key: "quantity",
        header: "Qty",
        sortable: true,
        sortValue: (row: OrderRow) => row.quantity,
        render: (row: OrderRow) =>
          `${row.quantity.toLocaleString("en-IN")} ${row.materialUnit}`,
      },
      {
        key: "unitPrice",
        header: "Price",
        render: (row: OrderRow) => formatINR(row.unitPrice),
      },
      {
        key: "totalAmount",
        header: "Total",
        sortable: true,
        sortValue: (row: OrderRow) => row.totalAmount,
        render: (row: OrderRow) => formatINR(row.totalAmount),
      },
      {
        key: "orderedAt",
        header: "Ordered",
        sortable: true,
        sortValue: (row: OrderRow) => row.orderedAt,
        render: (row: OrderRow) =>
          new Date(row.orderedAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
      },
      {
        key: "status",
        header: "Status",
        render: (row: OrderRow) => <StatusBadge value={row.status} />,
      },
      {
        key: "actions",
        header: "Actions",
        className: "text-right",
        render: (row: OrderRow) =>
          row.status === "Ordered" ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleReceive(row.id);
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark received
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [moduleData.orders],
  );

  function handleAddSupplier(e: React.FormEvent) {
    e.preventDefault();
    try {
      createSupplier(supplierForm);
      refresh();
      setAddOpen(false);
      setSupplierForm(emptySupplierForm);
      toast.success("Supplier added successfully.");
      setTab("suppliers");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not add supplier",
      );
    }
  }

  function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    try {
      createSupplierOrder({
        supplierId: orderForm.supplierId,
        materialId: orderForm.materialId,
        quantity: Number(orderForm.quantity),
        unitPrice: Number(orderForm.unitPrice),
        notes: orderForm.notes,
        markReceived: orderForm.markReceived,
      });
      refresh();
      setOrderOpen(false);
      setOrderForm({
        supplierId: "",
        materialId: "",
        quantity: "",
        unitPrice: "",
        notes: "",
        markReceived: false,
      });
      toast.success(
        orderForm.markReceived
          ? "Order placed and stock received."
          : "Material order placed.",
      );
      setTab(orderForm.markReceived ? "received" : "orders");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not place order",
      );
    }
  }

  function handleReceive(orderId: string) {
    try {
      receiveSupplierOrder(orderId);
      refresh();
      toast.success("Stock marked as received and inventory updated.");
      setTab("received");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not receive stock",
      );
    }
  }

  function onMaterialChange(materialId: string) {
    const material = moduleData.materials.find((m) => m.id === materialId);
    setOrderForm((prev) => ({
      ...prev,
      materialId,
      unitPrice: material ? String(material.purchasePrice) : prev.unitPrice,
      supplierId:
        prev.supplierId ||
        moduleData.suppliers.find((s) => s.name === material?.supplier)?.id ||
        prev.supplierId,
    }));
  }

  return (
    <div className="module-page">
      <ModuleHeader
        title="Suppliers"
        description="Supplier master, purchase orders, and received stock for inventory replenishment."
        breadcrumbs={[
          { label: "Dashboard", href: home },
          { label: "Suppliers" },
        ]}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setOrderOpen(true);
                setTab("orders");
              }}
            >
              <PackagePlus className="h-4 w-4" />
              Order Materials
            </Button>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Supplier
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Suppliers"
          value={String(moduleData.cards.total)}
          icon={Truck}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Active"
          value={String(moduleData.cards.active)}
          icon={UserCheck}
          tone="success"
          index={1}
        />
        <SummaryCard
          label="Pending Orders"
          value={String(moduleData.cards.pendingOrders)}
          icon={ClipboardList}
          tone="warning"
          index={2}
        />
        <SummaryCard
          label="Received Value"
          value={formatINR(moduleData.cards.receivedValue)}
          icon={Warehouse}
          tone="primary"
          index={3}
        />
      </div>

      <div className="mb-4 flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-xl px-4 py-2 text-sm font-medium transition",
              tab === t.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "suppliers" ? (
        <EnterpriseTable
          rows={moduleData.suppliers}
          columns={supplierColumns}
          rowKey={(row: Supplier) => row.id}
          searchPlaceholder="Search suppliers by name, phone, GST, contact…"
          searchFn={(row, q) =>
            [row.name, row.phone, row.email, row.gst, row.contactPerson, row.address]
              .join(" ")
              .toLowerCase()
              .includes(q)
          }
        />
      ) : null}

      {tab === "received" ? (
        <EnterpriseTable
          rows={moduleData.received}
          columns={receivedColumns}
          rowKey={(row) => row.id}
          searchPlaceholder="Search received stock by GRN, supplier, material…"
          searchFn={(row, q) =>
            [
              row.receiptNumber,
              row.orderNumber,
              row.supplierName,
              row.materialName,
            ]
              .join(" ")
              .toLowerCase()
              .includes(q)
          }
        />
      ) : null}

      {tab === "orders" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div>
              <h3 className="text-sm font-semibold">Purchase orders</h3>
              <p className="text-xs text-muted-foreground">
                Select supplier and material, set quantity and price, then place
                the order. Mark received to update inventory stock.
              </p>
            </div>
            <Button onClick={() => setOrderOpen(true)}>
              <PackagePlus className="h-4 w-4" />
              New Order
            </Button>
          </div>
          <EnterpriseTable
            rows={moduleData.orders}
            columns={orderColumns}
            rowKey={(row) => row.id}
            searchPlaceholder="Search orders by PO, supplier, material…"
            searchFn={(row, q) =>
              [row.orderNumber, row.supplierName, row.materialName, row.status]
                .join(" ")
                .toLowerCase()
                .includes(q)
            }
          />
        </div>
      ) : null}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Supplier</DialogTitle>
            <DialogDescription>
              Create a new supplier for material purchase orders.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSupplier} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="sup-name">Supplier name</Label>
                <Input
                  id="sup-name"
                  required
                  value={supplierForm.name}
                  onChange={(e) =>
                    setSupplierForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. UltraTech Distributors"
                />
              </div>
              <div>
                <Label htmlFor="sup-contact">Contact person</Label>
                <Input
                  id="sup-contact"
                  required
                  value={supplierForm.contactPerson}
                  onChange={(e) =>
                    setSupplierForm((p) => ({
                      ...p,
                      contactPerson: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="sup-phone">Phone</Label>
                <Input
                  id="sup-phone"
                  required
                  value={supplierForm.phone}
                  onChange={(e) =>
                    setSupplierForm((p) => ({
                      ...p,
                      phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                    }))
                  }
                  inputMode="numeric"
                  placeholder="10-digit mobile"
                />
              </div>
              <div>
                <Label htmlFor="sup-email">Email</Label>
                <Input
                  id="sup-email"
                  type="email"
                  value={supplierForm.email}
                  onChange={(e) =>
                    setSupplierForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="sup-gst">GSTIN</Label>
                <Input
                  id="sup-gst"
                  value={supplierForm.gst}
                  onChange={(e) =>
                    setSupplierForm((p) => ({ ...p, gst: e.target.value }))
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="sup-address">Address</Label>
                <Input
                  id="sup-address"
                  required
                  value={supplierForm.address}
                  onChange={(e) =>
                    setSupplierForm((p) => ({ ...p, address: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="sup-status">Status</Label>
                <select
                  id="sup-status"
                  value={supplierForm.status}
                  onChange={(e) =>
                    setSupplierForm((p) => ({
                      ...p,
                      status: e.target.value as "Active" | "Inactive",
                    }))
                  }
                  className="field-control"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="sup-notes">Notes</Label>
                <Input
                  id="sup-notes"
                  value={supplierForm.notes}
                  onChange={(e) =>
                    setSupplierForm((p) => ({ ...p, notes: e.target.value }))
                  }
                  placeholder="Optional notes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save supplier</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={orderOpen} onOpenChange={setOrderOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Materials</DialogTitle>
            <DialogDescription>
              Choose supplier and product from materials, then set quantity and
              purchase price.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePlaceOrder} className="space-y-4">
            <div>
              <Label htmlFor="ord-supplier">Supplier</Label>
              <select
                id="ord-supplier"
                required
                value={orderForm.supplierId}
                onChange={(e) =>
                  setOrderForm((p) => ({ ...p, supplierId: e.target.value }))
                }
                className="field-control"
              >
                <option value="">Select supplier…</option>
                {moduleData.suppliers
                  .filter((s) => s.status === "Active")
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <Label htmlFor="ord-material">Material / Product</Label>
              <select
                id="ord-material"
                required
                value={orderForm.materialId}
                onChange={(e) => onMaterialChange(e.target.value)}
                className="field-control"
              >
                <option value="">Select material…</option>
                {moduleData.materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} · {m.brand} ({m.category}) — stock {m.stock}{" "}
                    {m.unit}
                  </option>
                ))}
              </select>
              {selectedMaterial ? (
                <p className="text-xs text-muted-foreground">
                  Current purchase price:{" "}
                  {formatINR(selectedMaterial.purchasePrice)} /{" "}
                  {selectedMaterial.unit}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="ord-qty">
                  Quantity
                  {selectedMaterial ? ` (${selectedMaterial.unit})` : ""}
                </Label>
                <Input
                  id="ord-qty"
                  type="number"
                  min={1}
                  step="1"
                  required
                  value={orderForm.quantity}
                  onChange={(e) =>
                    setOrderForm((p) => ({ ...p, quantity: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="ord-price">Unit price (₹)</Label>
                <Input
                  id="ord-price"
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={orderForm.unitPrice}
                  onChange={(e) =>
                    setOrderForm((p) => ({ ...p, unitPrice: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm">
              Order total:{" "}
              <span className="font-semibold tabular-nums">
                {formatINR(orderTotal || 0)}
              </span>
            </div>

            <div>
              <Label htmlFor="ord-notes">Notes</Label>
              <Input
                id="ord-notes"
                value={orderForm.notes}
                onChange={(e) =>
                  setOrderForm((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="Optional delivery notes"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={orderForm.markReceived}
                onChange={(e) =>
                  setOrderForm((p) => ({
                    ...p,
                    markReceived: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-border"
              />
              Mark as received now (updates material stock)
            </label>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOrderOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Place order</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
