import { ManageAdminsModule } from "@/components/modules/manage-admins-module";
import { adminService } from "@/services/admin.service";

export default async function ManageAdminsPage() {
  const [admins, stats] = await Promise.all([
    adminService.listAdmins(),
    adminService.getAdminOnlyStats(),
  ]);

  return <ManageAdminsModule users={admins} stats={stats} adminsOnly />;
}
