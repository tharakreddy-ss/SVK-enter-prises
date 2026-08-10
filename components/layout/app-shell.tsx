import { AppShellFrame } from "@/components/layout/app-shell-frame";
import { Navbar } from "@/components/navbar/navbar";
import { Sidebar } from "@/components/sidebar/sidebar";
import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import { isSuperAdmin } from "@/lib/permissions";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (isSuperAdmin(session.user.role)) {
    redirect("/super-admin/dashboard");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/login?error=unauthorized");
  }

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <AppShellFrame
      sidebar={<Sidebar />}
      navbar={
        <Navbar
          userName={session.user.name}
          roleLabel="Administrator"
          settingsHref="/settings"
          profileHref="/settings"
          signOutAction={signOutAction}
        />
      }
    >
      {children}
    </AppShellFrame>
  );
}
