"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  customerSignOutAction,
  updateCustomerProfileAction,
  type CustomerActionState,
} from "@/app/actions/customer";

type Props = {
  customer: {
    name: string;
    phone: string;
    village: string;
    address: string;
    email: string;
    gst: string;
    creditLimit: number;
    pendingAmount: number;
    totalPurchased: number;
  };
};

const empty: CustomerActionState = {};

export function CustomerProfileForm({ customer }: Props) {
  const [state, action, pending] = useActionState(
    updateCustomerProfileAction,
    empty,
  );

  useEffect(() => {
    if (state.success) toast.success("Profile updated");
    else if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="card-3d card-3d-static space-y-4 border-primary/15 p-5 sm:p-6">
        <div className="module-panel-title text-primary">Account snapshot</div>
        <dl className="space-y-3 text-sm">
          <Row label="Phone" value={customer.phone} />
          <Row
            label="Credit limit"
            value={`₹${customer.creditLimit.toLocaleString("en-IN")}`}
          />
          <Row
            label="Outstanding"
            value={`₹${customer.pendingAmount.toLocaleString("en-IN")}`}
          />
          <Row
            label="Lifetime purchase"
            value={`₹${customer.totalPurchased.toLocaleString("en-IN")}`}
          />
        </dl>
        <form action={customerSignOutAction}>
          <Button type="submit" variant="outline" className="w-full">
            Sign out
          </Button>
        </form>
      </div>

      <form
        action={action}
        className="card-3d card-3d-static space-y-4 border-primary/15 p-5 sm:p-6"
      >
        <h2 className="font-display text-xl font-bold">Profile details</h2>
        <Field label="Name" name="name" defaultValue={customer.name} required />
        <Field label="Village / area" name="village" defaultValue={customer.village} />
        <Field label="Address" name="address" defaultValue={customer.address} />
        <Field label="Email" name="email" type="email" defaultValue={customer.email} />
        <Field label="GSTIN" name="gst" defaultValue={customer.gst} />
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving…" : "Save profile"}
        </Button>
      </form>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold text-foreground">{value}</dd>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  required,
  type = "text",
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="field-control border-primary/20 bg-background"
      />
    </label>
  );
}
