import { SettingsModule } from "@/components/modules/settings-module";
import { auth } from "@/lib/auth";

export default async function SettingsPage() {
  const session = await auth();
  return (
    <SettingsModule
      variant="admin"
      profileUser={
        session?.user
          ? {
              name: session.user.name ?? "Admin",
              email: session.user.email ?? "",
              role: session.user.role,
            }
          : undefined
      }
    />
  );
}
