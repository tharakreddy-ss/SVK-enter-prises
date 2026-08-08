"use client";

import { useEffect, useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  Building2,
  Check,
  FileText,
  Lock,
  Moon,
  Receipt,
  Shield,
  Sun,
  User,
  Bell,
} from "lucide-react";
import { ModuleHeader } from "@/components/layout/module-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PrintActions } from "@/components/print/print-actions";
import { COMPANY } from "@/lib/constants";
import { changeOwnPasswordAction } from "@/app/actions/settings";
import { cn } from "@/lib/helpers";

type Section =
  | "company"
  | "gst"
  | "invoice"
  | "theme"
  | "security"
  | "profile"
  | "password"
  | "notifications";

const SECTIONS: {
  id: Section;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "company", label: "Company Details", icon: Building2 },
  { id: "gst", label: "GST", icon: Receipt },
  { id: "invoice", label: "Invoice Settings", icon: FileText },
  { id: "theme", label: "Theme", icon: Sun },
  { id: "security", label: "Security", icon: Shield },
  { id: "profile", label: "Profile", icon: User },
  { id: "password", label: "Password", icon: Lock },
  { id: "notifications", label: "Notifications", icon: Bell },
];

const SETTINGS_STORAGE_KEY = "svk-erp-settings-v1";

type Props = {
  basePath?: string;
  variant?: "admin" | "super-admin";
  profileUser?: { name: string; email: string; role?: string };
};

function SettingsCard({
  title,
  description,
  children,
  onSave,
  saved,
  saving,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  onSave: () => void;
  saved: boolean;
  saving?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="card-3d card-3d-static p-5"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <Button size="sm" onClick={onSave} disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
      </div>
      {children}
      <AnimatePresence>
        {saved ? (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-success dark:bg-green-950/40"
          >
            <Check className="h-4 w-4" />
            Saved
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 px-4 py-3 transition hover:border-primary/30">
      <div>
        <div className="text-sm font-medium">{label}</div>
        {description ? (
          <div className="text-xs text-muted-foreground">{description}</div>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
          checked ? "bg-primary" : "bg-slate-300 dark:bg-slate-600",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
            checked && "translate-x-5",
          )}
        />
      </button>
    </label>
  );
}

export function SettingsModule({
  basePath = "",
  variant = "admin",
  profileUser,
}: Props) {
  const home = basePath ? `${basePath}/dashboard` : "/dashboard";
  const isSuperAdminSettings = variant === "super-admin";
  const sections = SECTIONS.filter((s) => {
    if (isSuperAdminSettings) return true;
    // Admin: operational prefs only (no org-wide security toggle)
    return s.id !== "security";
  });
  const { theme, setTheme } = useTheme();
  const [active, setActive] = useState<Section>("company");
  const [savedSection, setSavedSection] = useState<Section | null>(null);
  const [pwdPending, startPwdTransition] = useTransition();

  const [company, setCompany] = useState<{
    name: string;
    address: string;
    phone: string;
  }>({
    name: COMPANY.legalName,
    address: COMPANY.address,
    phone: COMPANY.phone,
  });

  const [gst, setGst] = useState<{
    gstin: string;
    cgst: string;
    sgst: string;
    igst: string;
  }>({
    gstin: COMPANY.gstin,
    cgst: "9",
    sgst: "9",
    igst: "18",
  });

  const [invoice, setInvoice] = useState({
    prefix: "INV-2026",
    terms:
      "Payment due within 15 days. Late payments may attract 1.5% monthly interest.",
    footer: "Thank you for your business — SVK Enterprises",
  });

  const [profile, setProfile] = useState({
    name: profileUser?.name ?? "SVK Super Admin",
    email: profileUser?.email ?? "superadmin@svk.local",
  });

  const [password, setPassword] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [security, setSecurity] = useState({ twoFactor: false });

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    paymentReminders: true,
    lowStock: true,
    dailySummary: false,
    userActivity: true,
  });

  useEffect(() => {
    if (profileUser) {
      setProfile({ name: profileUser.name, email: profileUser.email });
    }
  }, [profileUser]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        company?: typeof company;
        gst?: typeof gst;
        invoice?: typeof invoice;
        notifications?: typeof notifications;
        security?: typeof security;
      };
      if (parsed.company) setCompany(parsed.company);
      if (parsed.gst) setGst(parsed.gst);
      if (parsed.invoice) setInvoice(parsed.invoice);
      if (parsed.notifications) setNotifications(parsed.notifications);
      if (parsed.security) setSecurity(parsed.security);
    } catch {
      /* ignore corrupt storage */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persistPrefs() {
    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({ company, gst, invoice, notifications, security }),
    );
  }

  function save(section: Section) {
    if (section === "password") {
      if (password.next.length < 6) {
        toast.error("New password must be at least 6 characters");
        return;
      }
      if (password.next !== password.confirm) {
        toast.error("New password and confirmation do not match");
        return;
      }
      startPwdTransition(async () => {
        const fd = new FormData();
        fd.set("current", password.current);
        fd.set("next", password.next);
        fd.set("confirm", password.confirm);
        const result = await changeOwnPasswordAction({}, fd);
        if (result.error) {
          toast.error(result.error);
          return;
        }
        toast.success(result.success ?? "Password updated");
        setPassword({ current: "", next: "", confirm: "" });
        setSavedSection("password");
      });
      return;
    }

    if (
      section === "company" ||
      section === "gst" ||
      section === "invoice" ||
      section === "notifications" ||
      section === "security"
    ) {
      persistPrefs();
      toast.success("Settings saved");
    } else if (section === "profile") {
      toast.message("Profile name/email come from your login account");
    } else if (section === "theme") {
      toast.success("Theme preference updated");
    }
    setSavedSection(section);
  }

  useEffect(() => {
    if (!savedSection) return;
    const t = setTimeout(() => setSavedSection(null), 2500);
    return () => clearTimeout(t);
  }, [savedSection]);

  return (
    <div className="module-page">
      <ModuleHeader
        title={isSuperAdminSettings ? "System Settings" : "Settings"}
        description={
          isSuperAdminSettings
            ? "Organization preferences, tax configuration, and account controls."
            : "Your profile, password, invoice preferences, and operational alerts."
        }
        breadcrumbs={[
          { label: "Home", href: home },
          { label: isSuperAdminSettings ? "System Settings" : "Settings" },
        ]}
        actions={
          <PrintActions
            document={{
              title: "Company Settings",
              subtitle: "Company profile snapshot",
              meta: [
                { label: "Legal Name", value: company.name },
                { label: "Address", value: company.address },
                { label: "Phone", value: company.phone },
                { label: "Email", value: profile.email },
                { label: "GSTIN", value: gst.gstin },
                { label: "Website", value: COMPANY.website },
              ],
              sections: [
                {
                  title: "Company Details",
                  columns: [
                    { key: "field", header: "Field" },
                    { key: "value", header: "Value" },
                  ],
                  rows: [
                    { field: "Trade Name", value: company.name },
                    { field: "Tagline", value: COMPANY.tagline },
                    { field: "Address", value: company.address },
                    { field: "Phone", value: company.phone },
                    { field: "Email", value: profile.email },
                    { field: "GSTIN", value: gst.gstin },
                  ],
                },
              ],
            }}
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="card-3d card-3d-static h-fit space-y-1 p-2 lg:sticky lg:top-0">
          {sections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActive(id)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition",
                active === id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </button>
          ))}
        </nav>

        <div className="space-y-4">
          {active === "company" && (
            <SettingsCard
              title="Company Details"
              description={
                isSuperAdminSettings
                  ? "Organization identity shown on invoices and reports."
                  : "Company details used on invoices and customer documents."
              }
              onSave={() => save("company")}
              saved={savedSection === "company"}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="company-name">Company Name</Label>
                  <Input
                    id="company-name"
                    value={company.name}
                    onChange={(e) =>
                      setCompany((c) => ({ ...c, name: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="company-address">Address</Label>
                  <Input
                    id="company-address"
                    value={company.address}
                    onChange={(e) =>
                      setCompany((c) => ({ ...c, address: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
                <div>
                  <Label htmlFor="company-phone">Phone</Label>
                  <Input
                    id="company-phone"
                    value={company.phone}
                    onChange={(e) =>
                      setCompany((c) => ({ ...c, phone: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
              </div>
            </SettingsCard>
          )}

          {active === "gst" && (
            <SettingsCard
              title="GST Configuration"
              description="Tax registration and default rates."
              onSave={() => save("gst")}
              saved={savedSection === "gst"}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="gstin">GSTIN</Label>
                  <Input
                    id="gstin"
                    value={gst.gstin}
                    onChange={(e) =>
                      setGst((g) => ({ ...g, gstin: e.target.value }))
                    }
                    className="rounded-xl border-border font-mono uppercase"
                  />
                </div>
                <div>
                  <Label htmlFor="cgst">CGST (%)</Label>
                  <Input
                    id="cgst"
                    type="number"
                    value={gst.cgst}
                    onChange={(e) =>
                      setGst((g) => ({ ...g, cgst: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
                <div>
                  <Label htmlFor="sgst">SGST (%)</Label>
                  <Input
                    id="sgst"
                    type="number"
                    value={gst.sgst}
                    onChange={(e) =>
                      setGst((g) => ({ ...g, sgst: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
                <div>
                  <Label htmlFor="igst">IGST (%)</Label>
                  <Input
                    id="igst"
                    type="number"
                    value={gst.igst}
                    onChange={(e) =>
                      setGst((g) => ({ ...g, igst: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
              </div>
            </SettingsCard>
          )}

          {active === "invoice" && (
            <SettingsCard
              title="Invoice Settings"
              description="Numbering prefix and default terms."
              onSave={() => save("invoice")}
              saved={savedSection === "invoice"}
            >
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="inv-prefix">Invoice Prefix</Label>
                  <Input
                    id="inv-prefix"
                    value={invoice.prefix}
                    onChange={(e) =>
                      setInvoice((i) => ({ ...i, prefix: e.target.value }))
                    }
                    className="rounded-xl border-border font-mono"
                  />
                </div>
                <div>
                  <Label htmlFor="inv-terms">Payment Terms</Label>
                  <textarea
                    id="inv-terms"
                    rows={3}
                    value={invoice.terms}
                    onChange={(e) =>
                      setInvoice((i) => ({ ...i, terms: e.target.value }))
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <Label htmlFor="inv-footer">Invoice Footer</Label>
                  <Input
                    id="inv-footer"
                    value={invoice.footer}
                    onChange={(e) =>
                      setInvoice((i) => ({ ...i, footer: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
              </div>
            </SettingsCard>
          )}

          {active === "theme" && (
            <SettingsCard
              title="Theme"
              description="Switch between light and dark appearance."
              onSave={() => save("theme")}
              saved={savedSection === "theme"}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-4 text-left transition hover:border-primary/40",
                    theme === "light"
                      ? "border-primary bg-primary/5"
                      : "border-border",
                  )}
                >
                  <Sun className="h-5 w-5 text-amber-500" />
                  <div>
                    <div className="font-medium">Light</div>
                    <div className="text-xs text-muted-foreground">
                      Bright workspace for daytime
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-4 text-left transition hover:border-primary/40",
                    theme === "dark"
                      ? "border-primary bg-primary/5"
                      : "border-border",
                  )}
                >
                  <Moon className="h-5 w-5 text-indigo-400" />
                  <div>
                    <div className="font-medium">Dark</div>
                    <div className="text-xs text-muted-foreground">
                      Reduced glare for low-light use
                    </div>
                  </div>
                </button>
              </div>
            </SettingsCard>
          )}

          {active === "security" && (
            <SettingsCard
              title="Security"
              description="Additional account protection options."
              onSave={() => save("security")}
              saved={savedSection === "security"}
            >
              <Toggle
                checked={security.twoFactor}
                onChange={(v) => setSecurity({ twoFactor: v })}
                label="Two-Factor Authentication"
                description="Require OTP on login for admin accounts"
              />
            </SettingsCard>
          )}

          {active === "profile" && (
            <SettingsCard
              title="Profile"
              description="Your account details from login (read-only)."
              onSave={() => save("profile")}
              saved={savedSection === "profile"}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="profile-name">Full Name</Label>
                  <Input
                    id="profile-name"
                    value={profile.name}
                    readOnly
                    className="rounded-xl border-border bg-muted/40"
                  />
                </div>
                <div>
                  <Label htmlFor="profile-email">Email</Label>
                  <Input
                    id="profile-email"
                    type="email"
                    value={profile.email}
                    readOnly
                    className="rounded-xl border-border bg-muted/40"
                  />
                </div>
              </div>
            </SettingsCard>
          )}

          {active === "password" && (
            <SettingsCard
              title="Change Password"
              description="Update your login credentials."
              onSave={() => save("password")}
              saved={savedSection === "password"}
              saving={pwdPending}
            >
              <div className="grid max-w-md gap-4">
                <div>
                  <Label htmlFor="pwd-current">Current Password</Label>
                  <Input
                    id="pwd-current"
                    type="password"
                    value={password.current}
                    onChange={(e) =>
                      setPassword((p) => ({ ...p, current: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
                <div>
                  <Label htmlFor="pwd-new">New Password</Label>
                  <Input
                    id="pwd-new"
                    type="password"
                    value={password.next}
                    onChange={(e) =>
                      setPassword((p) => ({ ...p, next: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
                <div>
                  <Label htmlFor="pwd-confirm">Confirm New Password</Label>
                  <Input
                    id="pwd-confirm"
                    type="password"
                    value={password.confirm}
                    onChange={(e) =>
                      setPassword((p) => ({ ...p, confirm: e.target.value }))
                    }
                    className="rounded-xl border-border"
                  />
                </div>
              </div>
            </SettingsCard>
          )}

          {active === "notifications" && (
            <SettingsCard
              title="Notification Settings"
              description="Choose which alerts you receive."
              onSave={() => save("notifications")}
              saved={savedSection === "notifications"}
            >
              <div className="space-y-3">
                <Toggle
                  checked={notifications.emailAlerts}
                  onChange={(v) =>
                    setNotifications((n) => ({ ...n, emailAlerts: v }))
                  }
                  label="Email Alerts"
                  description="Important system notifications via email"
                />
                <Toggle
                  checked={notifications.paymentReminders}
                  onChange={(v) =>
                    setNotifications((n) => ({ ...n, paymentReminders: v }))
                  }
                  label="Payment Reminders"
                  description="Overdue and pending collection alerts"
                />
                <Toggle
                  checked={notifications.lowStock}
                  onChange={(v) =>
                    setNotifications((n) => ({ ...n, lowStock: v }))
                  }
                  label="Low Stock Alerts"
                  description="When materials fall below minimum stock"
                />
                <Toggle
                  checked={notifications.dailySummary}
                  onChange={(v) =>
                    setNotifications((n) => ({ ...n, dailySummary: v }))
                  }
                  label="Daily Summary"
                  description="End-of-day sales and collection digest"
                />
                {isSuperAdminSettings ? (
                  <Toggle
                    checked={notifications.userActivity}
                    onChange={(v) =>
                      setNotifications((n) => ({ ...n, userActivity: v }))
                    }
                    label="User Activity"
                    description="Team login and permission changes"
                  />
                ) : null}
              </div>
            </SettingsCard>
          )}
        </div>
      </div>
    </div>
  );
}
