"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Banknote,
  CalendarDays,
  IdCard,
  IndianRupee,
  Plus,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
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
  createStaff,
  recordStaffPayment,
  staffNetPay,
  updateStaffStatus,
  workTypeLabel,
} from "@/lib/mock-api/staff";
import {
  STAFF_DEPARTMENTS,
  STAFF_ROLES,
  STAFF_STATUSES,
  STAFF_WORK_TYPES,
  type CreateStaffInput,
} from "@/lib/validations/staff";
import type { getStaffModuleData } from "@/services/modules.service";
import type { StaffMember, StaffStatus, StaffWorkType } from "@/types/dashboard";
import { cn } from "@/lib/helpers";

type StaffModuleData = ReturnType<typeof getStaffModuleData>;

type Props = {
  data: StaffModuleData;
  basePath?: string;
};

const STATUS_FILTERS = ["All", ...STAFF_STATUSES] as const;
const WORK_FILTERS = ["All", ...STAFF_WORK_TYPES] as const;

const emptyForm: CreateStaffInput = {
  name: "",
  phone: "",
  email: "",
  role: STAFF_ROLES[0],
  department: STAFF_DEPARTMENTS[0],
  workType: "Monthly",
  basicSalary: 0,
  allowances: 0,
  deductions: 0,
  joinDate: new Date().toISOString().slice(0, 10),
  status: "Active",
  bankAccount: "",
  pan: "",
  address: "",
  notes: "",
};

function fmtDate(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function payPeriodLabel(workType: StaffWorkType) {
  return workTypeLabel(workType);
}

export function StaffModule({ data: initial, basePath = "" }: Props) {
  const home = basePath ? `${basePath}/dashboard` : "/dashboard";
  const [staff, setStaff] = useState(initial.staff);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [workFilter, setWorkFilter] = useState<string>("All");
  const [addOpen, setAddOpen] = useState(false);
  const [detail, setDetail] = useState<StaffMember | null>(null);
  const [form, setForm] = useState<CreateStaffInput>(emptyForm);
  const [saving, setSaving] = useState(false);

  const cards = useMemo(() => {
    const active = staff.filter((s) => s.status === "Active");
    return {
      total: staff.length,
      active: active.length,
      onLeave: staff.filter((s) => s.status === "On Leave").length,
      monthlyPayroll: active
        .filter((s) => s.workType === "Monthly")
        .reduce((sum, s) => sum + staffNetPay(s), 0),
      weeklyWages: active
        .filter((s) => s.workType === "Weekly")
        .reduce((sum, s) => sum + staffNetPay(s), 0),
    };
  }, [staff]);

  const filtered = useMemo(() => {
    return staff.filter((s) => {
      if (statusFilter !== "All" && s.status !== statusFilter) return false;
      if (workFilter !== "All" && s.workType !== workFilter) return false;
      return true;
    });
  }, [staff, statusFilter, workFilter]);

  function refreshFromList(next: StaffMember[]) {
    setStaff(next);
    if (detail) {
      setDetail(next.find((s) => s.id === detail.id) ?? null);
    }
  }

  async function submitAdd() {
    setSaving(true);
    try {
      const created = createStaff({
        ...form,
        phone: form.phone.replace(/\D/g, "").slice(0, 10),
        basicSalary: Number(form.basicSalary) || 0,
        allowances: Number(form.allowances) || 0,
        deductions: Number(form.deductions) || 0,
      });
      refreshFromList([created, ...staff.filter((s) => s.id !== created.id)]);
      toast.success(`${created.name} added to staff`);
      setAddOpen(false);
      setForm(emptyForm);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not add staff",
      );
    } finally {
      setSaving(false);
    }
  }

  function changeStatus(member: StaffMember, status: StaffStatus) {
    try {
      const updated = updateStaffStatus(member.id, status);
      refreshFromList(staff.map((s) => (s.id === updated.id ? updated : s)));
      toast.success(`Status updated to ${status}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update status",
      );
    }
  }

  function markPaid(member: StaffMember) {
    try {
      const updated = recordStaffPayment(member.id);
      refreshFromList(staff.map((s) => (s.id === updated.id ? updated : s)));
      toast.success(`Salary marked paid for ${member.name}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not record payment",
      );
    }
  }

  const columns = useMemo(
    () => [
      {
        key: "name",
        header: "Staff",
        sortable: true,
        sortValue: (row: StaffMember) => row.name,
        render: (row: StaffMember) => (
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: row.avatarColor }}
            >
              {row.name.charAt(0)}
            </span>
            <div className="min-w-0">
              <div className="font-medium">{row.name}</div>
              <div className="text-[11px] text-muted-foreground">
                {row.phone}
              </div>
            </div>
          </div>
        ),
      },
      {
        key: "role",
        header: "Role",
        sortable: true,
        sortValue: (row: StaffMember) => row.role,
        render: (row: StaffMember) => (
          <div>
            <div className="font-medium">{row.role}</div>
            <div className="text-[11px] text-muted-foreground">
              {row.department}
            </div>
          </div>
        ),
      },
      {
        key: "workType",
        header: "Work Type",
        sortable: true,
        sortValue: (row: StaffMember) => row.workType,
        render: (row: StaffMember) => (
          <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold">
            {row.workType}
          </span>
        ),
      },
      {
        key: "basic",
        header: "Basic",
        sortable: true,
        sortValue: (row: StaffMember) => row.basicSalary,
        render: (row: StaffMember) => (
          <div>
            <div className="font-medium">{formatINR(row.basicSalary)}</div>
            <div className="text-[11px] text-muted-foreground">
              {payPeriodLabel(row.workType)}
            </div>
          </div>
        ),
      },
      {
        key: "net",
        header: "Net Pay",
        sortable: true,
        sortValue: (row: StaffMember) => staffNetPay(row),
        render: (row: StaffMember) => (
          <span className="font-semibold text-primary">
            {formatINR(staffNetPay(row))}
          </span>
        ),
      },
      {
        key: "lastPaid",
        header: "Last Paid",
        sortable: true,
        sortValue: (row: StaffMember) => row.lastPaidDate,
        render: (row: StaffMember) => fmtDate(row.lastPaidDate),
      },
      {
        key: "status",
        header: "Status",
        render: (row: StaffMember) => <StatusBadge value={row.status} />,
      },
      {
        key: "actions",
        header: "Actions",
        className: "text-right whitespace-nowrap",
        render: (row: StaffMember) => (
          <div
            className="flex items-center justify-end gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            <Button variant="ghost" size="sm" onClick={() => setDetail(row)}>
              View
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
        title="Staff"
        description="Staff directory with roles, work type (monthly / weekly / daily / hourly), and salary details."
        breadcrumbs={[
          { label: "Dashboard", href: home },
          { label: "Staff" },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add staff
            </Button>
            <PrintActions
              document={{
                title: "Staff Directory",
                subtitle: "Roles, work type & salary",
                summary: [
                  { label: "Total Staff", value: String(cards.total) },
                  { label: "Active", value: String(cards.active) },
                  {
                    label: "Monthly Payroll",
                    value: formatINR(cards.monthlyPayroll),
                  },
                  {
                    label: "Weekly Wages",
                    value: formatINR(cards.weeklyWages),
                  },
                ],
                sections: [
                  {
                    columns: [
                      { key: "name", header: "Name" },
                      { key: "role", header: "Role" },
                      { key: "department", header: "Department" },
                      { key: "workType", header: "Work Type" },
                      { key: "basic", header: "Basic", align: "right" },
                      { key: "allowances", header: "Allowances", align: "right" },
                      { key: "deductions", header: "Deductions", align: "right" },
                      { key: "net", header: "Net Pay", align: "right" },
                      { key: "status", header: "Status" },
                    ],
                    rows: filtered.map((s) => ({
                      name: s.name,
                      role: s.role,
                      department: s.department,
                      workType: s.workType,
                      basic: formatINR(s.basicSalary),
                      allowances: formatINR(s.allowances),
                      deductions: formatINR(s.deductions),
                      net: formatINR(staffNetPay(s)),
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
          label="Total Staff"
          value={String(cards.total)}
          icon={Users}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Active"
          value={String(cards.active)}
          icon={UserCheck}
          tone="success"
          index={1}
        />
        <SummaryCard
          label="On Leave"
          value={String(cards.onLeave)}
          icon={CalendarDays}
          tone="warning"
          index={2}
        />
        <SummaryCard
          label="Monthly Payroll"
          value={formatINR(cards.monthlyPayroll)}
          hint="Active monthly staff net"
          icon={IndianRupee}
          tone="neutral"
          index={3}
        />
        <SummaryCard
          label="Weekly Wages"
          value={formatINR(cards.weeklyWages)}
          hint="Active weekly staff net"
          icon={Wallet}
          tone="warning"
          index={4}
        />
      </div>

      <EnterpriseTable
        rows={filtered}
        columns={columns}
        rowKey={(row) => row.id}
        searchPlaceholder="Search name, role, phone, department…"
        searchFn={(row, q) =>
          [row.name, row.role, row.phone, row.department, row.email, row.workType]
            .join(" ")
            .toLowerCase()
            .includes(q)
        }
        onRowClick={(row) => setDetail(row)}
        filters={
          <>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              {STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All statuses" : s}
                </option>
              ))}
            </select>
            <select
              value={workFilter}
              onChange={(e) => setWorkFilter(e.target.value)}
              className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              {WORK_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All work types" : s}
                </option>
              ))}
            </select>
          </>
        }
      />

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add staff</DialogTitle>
            <DialogDescription>
              Capture role, work type, and salary details for the new team
              member.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label className="mb-1.5">Staff name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full name"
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
                placeholder="10-digit mobile"
                inputMode="numeric"
              />
            </div>
            <div>
              <Label className="mb-1.5">Email</Label>
              <Input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="optional@"
              />
            </div>
            <div>
              <Label className="mb-1.5">Role</Label>
              <select
                className={fieldClass}
                value={form.role}
                onChange={(e) =>
                  setForm({
                    ...form,
                    role: e.target.value as (typeof STAFF_ROLES)[number],
                  })
                }
              >
                {STAFF_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="mb-1.5">Department</Label>
              <select
                className={fieldClass}
                value={form.department}
                onChange={(e) =>
                  setForm({
                    ...form,
                    department: e.target
                      .value as (typeof STAFF_DEPARTMENTS)[number],
                  })
                }
              >
                {STAFF_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="mb-1.5">Work type</Label>
              <select
                className={fieldClass}
                value={form.workType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    workType: e.target.value as StaffWorkType,
                  })
                }
              >
                {STAFF_WORK_TYPES.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="mb-1.5">Join date</Label>
              <Input
                type="date"
                value={form.joinDate}
                onChange={(e) =>
                  setForm({ ...form, joinDate: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="mb-1.5">
                Basic ({payPeriodLabel(form.workType)})
              </Label>
              <Input
                type="number"
                min={0}
                value={form.basicSalary}
                onChange={(e) =>
                  setForm({
                    ...form,
                    basicSalary: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <div>
              <Label className="mb-1.5">Allowances</Label>
              <Input
                type="number"
                min={0}
                value={form.allowances}
                onChange={(e) =>
                  setForm({
                    ...form,
                    allowances: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <div>
              <Label className="mb-1.5">Deductions</Label>
              <Input
                type="number"
                min={0}
                value={form.deductions}
                onChange={(e) =>
                  setForm({
                    ...form,
                    deductions: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <div>
              <Label className="mb-1.5">Status</Label>
              <select
                className={fieldClass}
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as StaffStatus,
                  })
                }
              >
                {STAFF_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="mb-1.5">Bank A/C (optional)</Label>
              <Input
                value={form.bankAccount}
                onChange={(e) =>
                  setForm({ ...form, bankAccount: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="mb-1.5">PAN (optional)</Label>
              <Input
                value={form.pan}
                onChange={(e) =>
                  setForm({
                    ...form,
                    pan: e.target.value.toUpperCase().slice(0, 10),
                  })
                }
                placeholder="ABCDE1234F"
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="mb-1.5">Address (optional)</Label>
              <Input
                value={form.address}
                onChange={(e) =>
                  setForm({ ...form, address: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="mb-1.5">Notes (optional)</Label>
              <Input
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Shift notes, emergency contact…"
              />
            </div>
          </div>
          <div className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-sm">
            Net pay preview:{" "}
            <span className="font-semibold text-primary">
              {formatINR(staffNetPay(form))}
            </span>{" "}
            <span className="text-muted-foreground">
              {payPeriodLabel(form.workType)}
            </span>
          </div>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setAddOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={submitAdd} disabled={saving}>
              {saving ? "Saving…" : "Add staff"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(detail)} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-lg">
          {detail ? (
            <>
              <DialogHeader>
                <DialogTitle>{detail.name}</DialogTitle>
                <DialogDescription>
                  {detail.role} · {detail.department}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold text-white"
                    style={{ backgroundColor: detail.avatarColor }}
                  >
                    {detail.name.charAt(0)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge value={detail.status} />
                      <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                        {detail.workType}
                      </span>
                    </div>
                    <div className="mt-1 text-muted-foreground">
                      {detail.phone}
                      {detail.email ? ` · ${detail.email}` : ""}
                    </div>
                  </div>
                </div>

                <div className="grid gap-2 rounded-xl border border-border bg-muted/20 p-3 sm:grid-cols-2">
                  <DetailRow
                    icon={IdCard}
                    label="Joined"
                    value={fmtDate(detail.joinDate)}
                  />
                  <DetailRow
                    icon={CalendarDays}
                    label="Last paid"
                    value={fmtDate(detail.lastPaidDate)}
                  />
                  <DetailRow
                    icon={Banknote}
                    label="Basic"
                    value={`${formatINR(detail.basicSalary)} ${payPeriodLabel(detail.workType)}`}
                  />
                  <DetailRow
                    icon={Wallet}
                    label="Allowances"
                    value={formatINR(detail.allowances)}
                  />
                  <DetailRow
                    icon={IndianRupee}
                    label="Deductions"
                    value={formatINR(detail.deductions)}
                  />
                  <DetailRow
                    icon={IndianRupee}
                    label="Net pay"
                    value={formatINR(staffNetPay(detail))}
                    emphasize
                  />
                </div>

                {(detail.bankAccount || detail.pan || detail.address) && (
                  <div className="rounded-xl border border-border px-3 py-2 text-xs text-muted-foreground">
                    {detail.bankAccount ? (
                      <div>Bank: {detail.bankAccount}</div>
                    ) : null}
                    {detail.pan ? <div>PAN: {detail.pan}</div> : null}
                    {detail.address ? <div>Address: {detail.address}</div> : null}
                    {detail.notes ? <div>Notes: {detail.notes}</div> : null}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {STAFF_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => changeStatus(detail, status)}
                      className={cn(
                        "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition",
                        detail.status === status
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:bg-muted",
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setDetail(null)}>
                  Close
                </Button>
                <Button onClick={() => markPaid(detail)}>
                  Mark salary paid
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  emphasize,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-background px-2.5 py-2">
      <Icon className="mt-0.5 h-3.5 w-3.5 text-primary" />
      <div>
        <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
          {label}
        </div>
        <div
          className={cn(
            "text-sm font-medium",
            emphasize && "text-primary font-semibold",
          )}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

const fieldClass = "field-control";
