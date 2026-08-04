"use client";

import { motion } from "framer-motion";
import {
  Shield,
  UserCheck,
  UserCog,
  Users,
  Settings,
  UserPlus,
} from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { SummaryCard } from "@/components/cards/summary-card";
import { EnterpriseTable } from "@/components/tables/enterprise-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { PrintActions } from "@/components/print/print-actions";
import type { Activity, AppUser } from "@/types/dashboard";

type UsersModuleData = {
  users: AppUser[];
  activities: Activity[];
  cards: {
    total: number;
    active: number;
    admins: number;
    sales: number;
  };
};

type Props = {
  data: UsersModuleData;
};

const ACTIVITY_ICONS = {
  customer: UserPlus,
  price: Settings,
  ledger: Settings,
  invoice: Settings,
  payment: Settings,
  stock: Settings,
  user: Users,
  settings: Settings,
} as const;

function formatRole(role: AppUser["role"]) {
  return role
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export function UsersModule({ data }: Props) {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6">
      <ModuleHeader
        title="Users"
        description="Team access, roles, permissions, and activity audit trail."
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Users" },
        ]}
        actions={
          <PrintActions
            document={{
              title: "Users",
              subtitle: "User directory",
              summary: [
                { label: "Total", value: String(data.cards.total) },
                { label: "Active", value: String(data.cards.active) },
                { label: "Admins", value: String(data.cards.admins) },
                { label: "Sales", value: String(data.cards.sales) },
              ],
              sections: [
                {
                  columns: [
                    { key: "name", header: "Name" },
                    { key: "email", header: "Email" },
                    { key: "role", header: "Role" },
                    { key: "status", header: "Status" },
                  ],
                  rows: data.users.map((u) => ({
                    name: u.name,
                    email: u.email,
                    role: formatRole(u.role),
                    status: u.status,
                  })),
                },
              ],
            }}
          />
        }
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Users"
          value={String(data.cards.total)}
          hint="Registered team members"
          icon={Users}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Active"
          value={String(data.cards.active)}
          hint="Currently enabled accounts"
          icon={UserCheck}
          tone="success"
          index={1}
        />
        <SummaryCard
          label="Admins"
          value={String(data.cards.admins)}
          hint="Admin & super admin roles"
          icon={Shield}
          tone="warning"
          index={2}
        />
        <SummaryCard
          label="Sales Executives"
          value={String(data.cards.sales)}
          hint="Field sales team"
          icon={UserCog}
          tone="neutral"
          index={3}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Team Directory
          </h2>
          <EnterpriseTable
            rows={data.users}
            rowKey={(u) => u.id}
            searchPlaceholder="Search users…"
            searchFn={(u, q) =>
              u.name.toLowerCase().includes(q) ||
              u.email.toLowerCase().includes(q) ||
              u.phone.includes(q) ||
              u.role.toLowerCase().includes(q)
            }
            columns={[
              {
                key: "name",
                header: "Name",
                sortable: true,
                sortValue: (u) => u.name,
                render: (u) => (
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: u.avatarColor }}
                    >
                      {u.name.charAt(0)}
                    </span>
                    <span className="font-medium">{u.name}</span>
                  </div>
                ),
              },
              {
                key: "role",
                header: "Role",
                sortable: true,
                sortValue: (u) => u.role,
                render: (u) => (
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                    {formatRole(u.role)}
                  </span>
                ),
              },
              {
                key: "email",
                header: "Email",
                render: (u) => u.email,
              },
              {
                key: "phone",
                header: "Phone",
                render: (u) => u.phone,
              },
              {
                key: "permissions",
                header: "Permissions",
                render: (u) => (
                  <span className="text-xs text-muted-foreground">
                    {u.permissions.join(", ")}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (u) => <StatusBadge value={u.status} />,
              },
              {
                key: "lastLogin",
                header: "Last Login",
                sortable: true,
                sortValue: (u) => u.lastLogin,
                render: (u) =>
                  new Date(u.lastLogin).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
              },
            ]}
          />
        </section>

        <motion.aside
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-soft)]"
        >
          <h3 className="mb-4 text-sm font-semibold tracking-tight">
            User & Settings Activity
          </h3>
          <ol className="relative max-h-[520px] space-y-4 overflow-y-auto border-l border-border pl-5">
            {data.activities.map((a) => {
              const Icon = ACTIVITY_ICONS[a.type] ?? Settings;
              return (
                <li key={a.id} className="relative">
                  <span className="absolute -left-[27px] flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="text-sm font-medium">{a.message}</div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {a.user} ·{" "}
                    {new Date(a.timestamp).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </li>
              );
            })}
          </ol>
        </motion.aside>
      </div>
    </div>
  );
}
