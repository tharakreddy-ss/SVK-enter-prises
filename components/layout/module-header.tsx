"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/helpers";

type Crumb = { label: string; href?: string };

type Props = {
  title: string;
  description?: string;
  breadcrumbs: Crumb[];
  actions?: React.ReactNode;
  className?: string;
};

export function ModuleHeader({
  title,
  description,
  breadcrumbs,
  actions,
  className,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className={cn(
        "mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <nav className="mb-2 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          {breadcrumbs.map((c, i) => (
            <span key={`${c.label}-${i}`} className="inline-flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3 opacity-60" />}
              {c.href ? (
                <Link
                  href={c.href}
                  className="rounded-md px-1 py-0.5 transition hover:bg-primary/10 hover:text-primary"
                >
                  {c.label}
                </Link>
              ) : (
                <span className="rounded-md bg-primary/10 px-1.5 py-0.5 font-semibold text-primary">
                  {c.label}
                </span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="truncate text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex w-full flex-wrap items-center justify-start gap-2 sm:w-auto sm:justify-end">
          {actions}
        </div>
      ) : null}
    </motion.div>
  );
}
