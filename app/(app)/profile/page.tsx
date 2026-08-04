import { auth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";

export default async function ProfilePage() {
  const session = await auth();

  return (
    <div className="flex-1 p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Profile
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">Your account details</p>

      <div className="mt-6 max-w-lg space-y-4 rounded-xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Name
          </div>
          <div className="mt-1 text-sm font-medium">{session?.user?.name}</div>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Email
          </div>
          <div className="mt-1 text-sm font-medium">{session?.user?.email}</div>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Role
          </div>
          <div className="mt-1">
            <Badge>{session?.user?.role}</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
