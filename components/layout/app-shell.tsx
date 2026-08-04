import { AppShellFrame } from "@/components/layout/app-shell-frame";
import { Navbar } from "@/components/navbar/navbar";
import { auth, signOut } from "@/lib/auth";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await auth();

  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <AppShellFrame
      navbar={
        <Navbar
          userName={session?.user?.name}
          notificationCount={3}
          signOutAction={signOutAction}
        />
      }
    >
      {children}
    </AppShellFrame>
  );
}
