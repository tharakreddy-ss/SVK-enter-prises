import { cn } from "@/lib/helpers";

type Props = {
  active?: boolean;
  children: React.ReactNode;
  className?: string;
};

export function Badge({ active = true, children, className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-medium",
        active
          ? "bg-teal-50 text-teal-800"
          : "bg-slate-100 text-slate-600",
        className,
      )}
    >
      {children}
    </span>
  );
}
