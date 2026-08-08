import { auth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { ModuleHeader } from "@/components/layout/module-header";

export default async function SuperAdminProfilePage() {
  const session = await auth();

  return (
    <div className="module-page">
      <ModuleHeader
        title="Profile"
        description="Super admin account details"
        breadcrumbs={[
          { label: "Dashboard", href: "/super-admin/dashboard" },
          { label: "Profile" },
        ]}
      />

      <div className="card-3d card-3d-static max-w-lg space-y-4 p-5 md:p-6">
        <div>
          <div className="module-panel-title">Name</div>
          <div className="mt-1 text-sm font-semibold text-foreground">
            {session?.user?.name}
          </div>
        </div>
        <div>
          <div className="module-panel-title">Email</div>
          <div className="mt-1 text-sm font-semibold text-foreground">
            {session?.user?.email}
          </div>
        </div>
        <div>
          <div className="module-panel-title">Role</div>
          <div className="mt-1">
            <Badge>{session?.user?.role}</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
