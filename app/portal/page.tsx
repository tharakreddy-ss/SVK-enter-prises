import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { homePathForRole } from "@/lib/permissions";

/** Post-login router — sends each role to the correct portal home. */
export default async function PortalPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  redirect(homePathForRole(session.user.role));
}
