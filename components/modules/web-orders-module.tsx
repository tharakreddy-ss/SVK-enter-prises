"use client";

import { useTransition } from "react";
import type { WebOrder, WebOrderStatus } from "@/types/dashboard";
import { updateWebOrderStatusAction } from "@/app/actions/customer";
import { formatINR } from "@/lib/mock-db/utils";
import { cn } from "@/lib/helpers";

const STATUSES: WebOrderStatus[] = [
  "New",
  "Confirmed",
  "Preparing",
  "Ready",
  "Dispatched",
  "Completed",
  "Cancelled",
];

export function WebOrdersModule({ rows }: { rows: WebOrder[] }) {
  const [, startTransition] = useTransition();

  return (
    <div className="module-page space-y-4">
      <div>
        <p className="module-panel-title">Customer website</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground">
          Website Orders
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Material orders from the customer store — mapped to the same customer
          records as Sales / Ledger.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="card-3d card-3d-static px-5 py-10 text-center text-sm text-muted-foreground">
          No website orders yet.
        </p>
      ) : (
        <div className="card-3d card-3d-static overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-primary/5 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Reference</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Materials</th>
                  <th className="px-4 py-3 font-semibold text-right">Estimate</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-primary">{row.reference}</p>
                      <p className="text-xs text-muted-foreground">Website</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{row.customerName}</p>
                      <p className="text-xs text-muted-foreground">
                        {row.phone}
                        {row.village ? ` · ${row.village}` : ""}
                      </p>
                      {row.notes ? (
                        <p className="mt-1 max-w-xs text-xs text-muted-foreground line-clamp-2">
                          {row.notes}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {row.lines
                        .map((l) => `${l.materialName} ×${l.quantity}`)
                        .join(", ")}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatINR(row.estimateTotal)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="field-control h-9 w-[9.5rem]"
                        value={row.status}
                        onChange={(e) => {
                          const status = e.target.value as WebOrderStatus;
                          startTransition(async () => {
                            await updateWebOrderStatusAction(row.id, status);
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
                  ? "bg-primary/10 text-primary"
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
