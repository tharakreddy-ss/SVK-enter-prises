import { SettingsModule } from "@/components/modules/settings-module";
import { auth } from "@/lib/auth";

export default async function SuperAdminSettingsPage() {
  const session = await auth();
  return (
    <SettingsModule
      basePath="/super-admin"
      variant="super-admin"
      profileUser={
        session?.user
          ? {
              name: session.user.name ?? "Super Admin",
              email: session.user.email ?? "",
              role: session.user.role,
            }
          : undefined
      }
    />
  );
}
