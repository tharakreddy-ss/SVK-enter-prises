import { cn } from "@/lib/helpers";

const styles: Record<string, string> = {
  Active: "bg-green-50 text-success",
  Inactive: "bg-slate-100 text-slate-600",
  "On Leave": "bg-amber-50 text-amber-700",
  Paid: "bg-green-50 text-success",
  Partial: "bg-amber-50 text-amber-700",
  Unpaid: "bg-red-50 text-danger",
  "Credit Hold": "bg-red-50 text-danger",
  Low: "bg-amber-50 text-amber-700",
  Out: "bg-red-50 text-danger",
  Healthy: "bg-green-50 text-success",
  Invoice: "bg-sky-50 text-sky-700",
  Payment: "bg-green-50 text-success",
  Adjustment: "bg-violet-50 text-violet-700",
  Ordered: "bg-amber-50 text-amber-700",
  Received: "bg-green-50 text-success",
  Cancelled: "bg-slate-100 text-slate-600",
  Completed: "bg-green-50 text-success",
  Open: "bg-amber-50 text-amber-700",
  Sales: "bg-green-50 text-success",
  "Supplier orders": "bg-sky-50 text-sky-700",
  "Staff salary": "bg-amber-50 text-amber-700",
  Summary: "bg-muted text-muted-foreground",
  Result: "bg-violet-50 text-violet-700",
};

export function StatusBadge({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-lg px-2 py-0.5 text-[11px] font-semibold",
        styles[value] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {value}
    </span>
  );
}
