"use client";

import { useState, useTransition } from "react";
import { lookupEnquiryAction } from "@/app/actions/enquiries";
import type { WebEnquiry } from "@/types/dashboard";
import { cn } from "@/lib/helpers";

type Props = {
  initialRef?: string;
};

export function TrackEnquiryForm({ initialRef = "" }: Props) {
  const [reference, setReference] = useState(initialRef);
  const [phone, setPhone] = useState("");
  const [rows, setRows] = useState<WebEnquiry[] | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const found = await lookupEnquiryAction({ reference, phone });
      setRows(found);
      if (!found.length) {
        setError("No enquiries found. Check the reference or phone number.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={onSubmit}
        className="card-3d card-3d-static grid gap-4 p-5 sm:grid-cols-2 sm:p-6"
      >
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-foreground">
            Enquiry reference
          </span>
          <input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="ENQ-0001"
            className="field-control bg-background uppercase"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-foreground">
            Or phone number
          </span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 …"
            className="field-control bg-background"
          />
        </label>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-b from-[#0d9488] to-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {pending ? "Looking up…" : "Track enquiry"}
          </button>
          {error ? (
            <p className="mt-3 text-sm font-medium text-danger">{error}</p>
          ) : null}
        </div>
      </form>

      {rows && rows.length > 0 ? (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.id} className="card-3d card-3d-static px-5 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold text-foreground">
                    {row.reference}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {new Date(row.createdAt).toLocaleString("en-IN")} ·{" "}
                    {row.source}
                  </p>
                </div>
                <StatusPill status={row.status} />
              </div>
              <p className="mt-3 text-sm text-foreground/80">{row.message}</p>
              {row.lines.length > 0 ? (
                <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                  {row.lines.map((line) => (
                    <li key={`${row.id}-${line.materialId}`}>
                      {line.materialName} × {line.quantity} {line.unit}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function StatusPill({ status }: { status: WebEnquiry["status"] }) {
  return (
    <span
      className={cn(
        "rounded-md px-2.5 py-1 text-xs font-semibold",
        status === "New" && "bg-sky-50 text-sky-800",
        status === "Contacted" && "bg-amber-50 text-amber-800",
        status === "Quoted" && "bg-violet-50 text-violet-800",
        status === "Closed" && "bg-muted text-muted-foreground",
      )}
    >
      {status}
    </span>
  );
}
