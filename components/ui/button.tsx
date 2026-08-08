import { type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/helpers";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-[#0d9488] to-primary text-primary-foreground shadow-[0_8px_20px_-10px_rgba(15,118,110,0.65)] hover:from-[#14b8a6] hover:to-[#0f766e] hover:shadow-[0_12px_28px_-12px_rgba(15,118,110,0.75)]",
  secondary:
    "bg-white text-slate-800 border border-border shadow-sm hover:bg-slate-50 hover:shadow-md dark:bg-card dark:text-foreground",
  ghost:
    "bg-transparent text-slate-700 hover:bg-slate-100/90 dark:text-slate-200 dark:hover:bg-slate-800",
  danger:
    "bg-gradient-to-b from-red-500 to-danger text-white shadow-[0_8px_20px_-10px_rgba(220,38,38,0.55)] hover:from-red-400 hover:to-red-700",
  outline:
    "border border-primary/35 text-primary bg-primary/5 shadow-sm hover:bg-primary/10 hover:shadow-md",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-3.5 text-sm",
  lg: "h-11 px-5 text-sm",
  icon: "h-9 w-9 p-0",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
