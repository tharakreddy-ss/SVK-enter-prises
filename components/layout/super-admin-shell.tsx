import { redirect } from "next/navigation";
import { AppShellFrame } from "@/components/layout/app-shell-frame";
import { Navbar } from "@/components/navbar/navbar";
import { SuperAdminSidebar } from "@/components/sidebar/sidebar";
import { auth, signOut } from "@/lib/auth";
import { canAccessSuperAdminPortal } from "@/lib/permissions";

export async function SuperAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user || !canAccessSuperAdminPortal(session.user.role)) {
    redirect("/dashboard");
  }

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <AppShellFrame
      sidebar={<SuperAdminSidebar />}
      navbar={
        <Navbar
          userName={session.user.name}
          roleLabel="Super Admin"
          settingsHref="/super-admin/settings"
          profileHref="/super-admin/profile"
          notificationCount={0}
          signOutAction={signOutAction}
        />
      }
    >
      {children}
    </AppShellFrame>
  );
}
