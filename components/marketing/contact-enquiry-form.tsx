"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  submitEnquiryAction,
  type EnquiryActionState,
} from "@/app/actions/enquiries";

type Props = {
  defaultMessage?: string;
  source?: "contact" | "product";
  materialId?: string;
  materialLabel?: string;
};

const empty: EnquiryActionState = {};

export function ContactEnquiryForm({
  defaultMessage = "",
  source = "contact",
  materialId,
  materialLabel,
}: Props) {
  const [state, action, pending] = useActionState(submitEnquiryAction, empty);

  useEffect(() => {
    if (state.success && state.reference) {
      toast.success(`Enquiry received — ${state.reference}`);
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  const linesJson =
    materialId != null
      ? JSON.stringify([{ materialId, quantity: 1 }])
      : "[]";

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="linesJson" value={linesJson} />
      {materialLabel ? (
        <p className="rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-900">
          Enquiry includes: <strong>{materialLabel}</strong>
        </p>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" htmlFor="name">
          <input
            id="name"
            name="name"
            required
            autoComplete="name"
            className="field-control bg-background"
            placeholder="Full name"
          />
        </Field>
        <Field label="Phone" htmlFor="phone">
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            className="field-control bg-background"
            placeholder="+91 …"
          />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Village / area" htmlFor="village">
          <input
            id="village"
            name="village"
            className="field-control bg-background"
            placeholder="Optional"
          />
        </Field>
        <Field label="Email (optional)" htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className="field-control bg-background"
            placeholder="you@example.com"
          />
        </Field>
      </div>
      <Field label="What do you need?" htmlFor="message">
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          defaultValue={defaultMessage}
          className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--primary)_18%,transparent)]"
          placeholder="Material, quantity, and preferred delivery date"
        />
      </Field>
      {state.success && state.reference ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Saved as <strong>{state.reference}</strong>.{" "}
          <Link href={`/track?ref=${state.reference}`} className="underline">
            Track this enquiry
          </Link>
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Sending…" : "Send enquiry"}
      </Button>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block space-y-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}
