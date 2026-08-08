"use client";

import { SuperAdminDashboard } from "@/components/modules/super-admin-dashboard";
import { getDashboardAnalytics } from "@/services/dashboard-analytics.service";
import type { ManagedUser } from "@/services/admin.service";

type Props = {
  recentAdmins: ManagedUser[];
};

/** Client wrapper so KPI analytics share the browser mockDb with Place Order / Sales. */
export default function SuperAdminDashboardClient({ recentAdmins }: Props) {
  const analytics = getDashboardAnalytics();
  return (
    <SuperAdminDashboard analytics={analytics} recentAdmins={recentAdmins} />
  );
}
