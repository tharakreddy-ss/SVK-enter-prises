"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  customerSignInAction,
  type CustomerActionState,
} from "@/app/actions/customer";

const empty: CustomerActionState = {};

export function CustomerSignInForm() {
  const router = useRouter();
  const [state, action, pending] = useActionState(customerSignInAction, empty);

  useEffect(() => {
    if (state.success) {
      toast.success("Signed in");
      router.push("/profile");
      router.refresh();
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state, router]);

  return (
    <form action={action} className="card-3d card-3d-static space-y-4 border-primary/15 p-5 sm:p-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Customer sign in
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Use your registered yard phone. Demo PIN = last 4 digits.
        </p>
      </div>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Phone</span>
        <input
          name="phone"
          required
          defaultValue="9876543201"
          className="field-control border-primary/20 bg-background"
          placeholder="10-digit phone"
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">PIN</span>
        <input
          name="pin"
          required
          defaultValue="3201"
          className="field-control border-primary/20 bg-background"
          placeholder="Last 4 digits"
        />
      </label>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Example: Ramesh Traders · 9876543201 · PIN 3201
      </p>
    </form>
  );
}
