"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  Shield,
  UserCheck,
  UserX,
  Users,
  UserPlus,
  Pencil,
  KeyRound,
  Power,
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
import {
  createAdminAction,
  updateAdminAction,
  toggleAdminActiveAction,
  resetAdminPasswordAction,
  type AdminActionState,
} from "@/app/actions/admins";
import type { ManagedUser } from "@/services/admin.service";

type Props = {
  users: ManagedUser[];
  stats: {
    total: number;
    active: number;
    admins: number;
    staff: number;
    inactive: number;
  };
  /** When true, only ADMIN role users are shown as primary focus */
  adminsOnly?: boolean;
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : label}
    </Button>
  );
}

function formatRole(role: string) {
  return role
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export function ManageAdminsModule({ users, stats, adminsOnly = false }: Props) {
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<ManagedUser | null>(null);
  const [resetUser, setResetUser] = useState<ManagedUser | null>(null);

  const [createState, createAction] = useActionState(
    createAdminAction,
    {} as AdminActionState,
  );
  const [updateState, updateAction] = useActionState(
    async (prev: AdminActionState, formData: FormData) => {
      if (!editUser) return { error: "No user selected" };
      return updateAdminAction(editUser.id, prev, formData);
    },
    {} as AdminActionState,
  );
  const [resetState, resetAction] = useActionState(
    async (prev: AdminActionState, formData: FormData) => {
      if (!resetUser) return { error: "No user selected" };
      return resetAdminPasswordAction(resetUser.id, prev, formData);
    },
    {} as AdminActionState,
  );

  useEffect(() => {
    if (createState.success) {
      toast.success(createState.success);
      setCreateOpen(false);
    }
    if (createState.error) toast.error(createState.error);
  }, [createState]);

  useEffect(() => {
    if (updateState.success) {
      toast.success(updateState.success);
      setEditUser(null);
    }
    if (updateState.error) toast.error(updateState.error);
  }, [updateState]);

  useEffect(() => {
    if (resetState.success) {
      toast.success(resetState.success);
      setResetUser(null);
    }
    if (resetState.error) toast.error(resetState.error);
  }, [resetState]);

  async function onToggleActive(user: ManagedUser) {
    const result = await toggleAdminActiveAction(user.id, !user.isActive);
    if (result.error) toast.error(result.error);
    else if (result.success) toast.success(result.success);
  }

  return (
    <div className="module-page">
      <ModuleHeader
        title={adminsOnly ? "Manage Admins" : "All Users"}
        description={
          adminsOnly
            ? "Create, edit, deactivate, and reset passwords for admin accounts."
            : "Full directory of admin and staff accounts under your control."
        }
        breadcrumbs={[
          { label: "Super Admin", href: "/super-admin/dashboard" },
          { label: adminsOnly ? "Manage Admins" : "All Users" },
        ]}
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Add {adminsOnly ? "Admin" : "User"}
          </Button>
        }
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Accounts"
          value={String(stats.total)}
          hint={adminsOnly ? "Admin accounts" : "Admin + staff"}
          icon={Users}
          tone="primary"
          index={0}
        />
        <SummaryCard
          label="Active"
          value={String(stats.active)}
          hint="Can sign in"
          icon={UserCheck}
          tone="success"
          index={1}
        />
        <SummaryCard
          label="Admins"
          value={String(stats.admins)}
          hint="Portal administrators"
          icon={Shield}
          tone="warning"
          index={2}
        />
        <SummaryCard
          label={adminsOnly ? "Inactive" : "Staff"}
          value={String(adminsOnly ? stats.inactive : stats.staff)}
          hint={adminsOnly ? "Disabled accounts" : "Operations staff"}
          icon={adminsOnly ? UserX : Users}
          tone="neutral"
          index={3}
        />
      </section>

      <EnterpriseTable
        rows={users}
        rowKey={(u) => u.id}
        searchPlaceholder="Search by name, email, or role…"
        searchFn={(u, q) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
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
            key: "status",
            header: "Status",
            render: (u) => (
              <StatusBadge value={u.isActive ? "Active" : "Inactive"} />
            ),
          },
          {
            key: "updatedAt",
            header: "Updated",
            sortable: true,
            sortValue: (u) => u.updatedAt,
            render: (u) =>
              new Date(u.updatedAt).toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
          },
          {
            key: "actions",
            header: "Actions",
            render: (u) => (
              <div className="flex flex-wrap items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Edit"
                  onClick={() => setEditUser(u)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Reset password"
                  onClick={() => setResetUser(u)}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={u.isActive ? "Deactivate" : "Activate"}
                  onClick={() => onToggleActive(u)}
                >
                  <Power
                    className={
                      u.isActive
                        ? "h-3.5 w-3.5 text-danger"
                        : "h-3.5 w-3.5 text-success"
                    }
                  />
                </Button>
              </div>
            ),
          },
        ]}
      />

      {/* Create */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create account</DialogTitle>
            <DialogDescription>
              {adminsOnly
                ? "New admins can sign in to the admin portal."
                : "New admins can sign in to the admin portal. Staff get operational access only."}
            </DialogDescription>
          </DialogHeader>
          <form action={createAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="create-name">Full name</Label>
              <Input id="create-name" name="name" required placeholder="Ravi Kumar" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-email">Email</Label>
              <Input
                id="create-email"
                name="email"
                type="email"
                required
                placeholder="admin@svk.local"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-password">Temporary password</Label>
              <Input
                id="create-password"
                name="password"
                type="password"
                required
                minLength={6}
                placeholder="Min. 6 characters"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-role">Role</Label>
              {adminsOnly ? (
                <input type="hidden" name="role" value="ADMIN" />
              ) : null}
              <select
                id="create-role"
                name={adminsOnly ? undefined : "role"}
                defaultValue="ADMIN"
                disabled={adminsOnly}
                className="h-9 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-70"
              >
                <option value="ADMIN">Admin</option>
                {!adminsOnly ? <option value="STAFF">Staff</option> : null}
              </select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton label="Create account" />
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit */}
      <Dialog open={!!editUser} onOpenChange={(o) => !o && setEditUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit account</DialogTitle>
            <DialogDescription>
              Update name, email, or role. Leave password blank to keep the
              current one.
            </DialogDescription>
          </DialogHeader>
          {editUser ? (
            <form action={updateAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full name</Label>
                <Input
                  id="edit-name"
                  name="name"
                  required
                  defaultValue={editUser.name}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  name="email"
                  type="email"
                  required
                  defaultValue={editUser.email}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                {adminsOnly ? (
                  <input type="hidden" name="role" value="ADMIN" />
                ) : null}
                <select
                  id="edit-role"
                  name={adminsOnly ? undefined : "role"}
                  defaultValue={adminsOnly ? "ADMIN" : editUser.role}
                  disabled={adminsOnly}
                  className="h-9 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-70"
                >
                  <option value="ADMIN">Admin</option>
                  {!adminsOnly ? <option value="STAFF">Staff</option> : null}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-password">New password (optional)</Label>
                <Input
                  id="edit-password"
                  name="password"
                  type="password"
                  minLength={6}
                  placeholder="Leave blank to keep current"
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditUser(null)}
                >
                  Cancel
                </Button>
                <SubmitButton label="Save changes" />
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Reset password */}
      <Dialog open={!!resetUser} onOpenChange={(o) => !o && setResetUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
            <DialogDescription>
              Set a new temporary password for {resetUser?.name}.
            </DialogDescription>
          </DialogHeader>
          {resetUser ? (
            <form action={resetAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-password">New password</Label>
                <Input
                  id="reset-password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  placeholder="Min. 6 characters"
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setResetUser(null)}
                >
                  Cancel
                </Button>
                <SubmitButton label="Reset password" />
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
