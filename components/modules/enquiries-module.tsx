"use client";

import { useTransition } from "react";
import type { WebEnquiry, WebEnquiryStatus } from "@/types/dashboard";
import { updateEnquiryStatusAction } from "@/app/actions/enquiries";
import { cn } from "@/lib/helpers";

const STATUSES: WebEnquiryStatus[] = ["New", "Contacted", "Quoted", "Closed"];

export function EnquiriesModule({ rows }: { rows: WebEnquiry[] }) {
  const [, startTransition] = useTransition();

  return (
    <div className="module-page space-y-4">
      <div>
        <p className="module-panel-title">Website</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground">
          Web enquiries
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Quote and contact requests from the customer website.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="card-3d card-3d-static px-5 py-10 text-center text-sm text-muted-foreground">
          No web enquiries yet.
        </p>
      ) : (
        <div className="card-3d card-3d-static overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reference</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{row.reference}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {row.source}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{row.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {row.phone}
                        {row.village ? ` · ${row.village}` : ""}
                      </p>
                      <p className="mt-1 max-w-xs text-xs text-muted-foreground line-clamp-2">
                        {row.message}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {row.lines.length === 0
                        ? "—"
                        : row.lines
                            .map((l) => `${l.materialName} ×${l.quantity}`)
                            .join(", ")}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="field-control h-9 w-[8.5rem]"
                        value={row.status}
                        onChange={(e) => {
                          const status = e.target.value as WebEnquiryStatus;
                          startTransition(async () => {
                            await updateEnquiryStatusAction(row.id, status);
                          });
                        }}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(row.createdAt).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
            <span
              className={cn(
                "inline-flex rounded px-1.5 py-0.5 font-medium",
                rows.some((r) => r.status === "New")
                  ? "bg-sky-50 text-sky-800"
                  : "bg-muted",
              )}
            >
              {rows.filter((r) => r.status === "New").length} new
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
