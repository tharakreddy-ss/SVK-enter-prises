import SuperAdminDashboardClient from "./dashboard-client";
import { adminService } from "@/services/admin.service";

export default async function SuperAdminDashboardPage() {
  let recentAdmins: Awaited<ReturnType<typeof adminService.listAdmins>> = [];
  try {
    const admins = await adminService.listAdmins();
    recentAdmins = admins.slice(0, 5);
  } catch {
    recentAdmins = [];
  }

  return <SuperAdminDashboardClient recentAdmins={recentAdmins} />;
}
