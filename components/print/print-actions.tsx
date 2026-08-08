"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { printDocument } from "@/lib/print/print";
import { exportToExcel } from "@/lib/print/export-csv";
import type { PrintDocumentOptions, PrintColumn } from "@/lib/print/types";
import { cn } from "@/lib/helpers";

type Props = {
  /** Base document used for Print + Export PDF */
  document: PrintDocumentOptions;
  /** Optional excel override (defaults to first section) */
  excel?: {
    filename: string;
    columns: PrintColumn[];
    rows: Record<string, string | number>[];
  };
  /** Extra print presets shown in a dropdown menu */
  presets?: { label: string; document: PrintDocumentOptions }[];
  className?: string;
  size?: "sm" | "md" | "lg" | "icon";
};

export function PrintActions({
  document,
  excel,
  presets,
  className,
  size = "sm",
}: Props) {
  const [open, setOpen] = useState(false);

  function handlePrint(doc: PrintDocumentOptions = document) {
    const ok = printDocument(doc);
    setOpen(false);
    if (!ok) {
      toast.error("Could not open print dialog. Check browser popup settings.");
    }
  }

  function handlePdf() {
    // Browser print dialog → Save as PDF
    const ok = printDocument({ ...document, title: `${document.title} (PDF)` });
    if (ok) {
      toast.message("Use Save as PDF in the print dialog");
    } else {
      toast.error("Could not open print dialog. Check browser popup settings.");
    }
  }

  function handleExcel() {
    try {
      const section = document.sections[0];
      const payload = excel ?? {
        filename: document.title.replace(/\s+/g, "-").toLowerCase(),
        columns: section?.columns ?? [],
        rows: section?.rows ?? [],
      };
      exportToExcel(payload.filename, payload.columns, payload.rows);
      toast.success("Excel (CSV) exported");
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not export Excel",
      );
    }
  }

  return (
    <div className={cn("relative flex flex-wrap items-center gap-2", className)}>
      {presets && presets.length > 0 ? (
        <div className="relative">
          <Button
            type="button"
            variant="outline"
            size={size}
            onClick={() => setOpen((v) => !v)}
          >
            <Printer className="h-4 w-4" />
            Print
          </Button>
          {open ? (
            <>
              <button
                type="button"
                className="fixed inset-0 z-40 cursor-default"
                aria-label="Close print menu"
                onClick={() => setOpen(false)}
              />
              <div className="absolute right-0 z-50 mt-1 min-w-[220px] overflow-hidden rounded-xl border border-border bg-card py-1 shadow-[var(--shadow-lift)]">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted"
                    onClick={() => handlePrint(p.document)}
                  >
                    <Printer className="h-3.5 w-3.5 text-muted-foreground" />
                    {p.label}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>
      ) : (
        <Button type="button" variant="outline" size={size} onClick={() => handlePrint()}>
          <Printer className="h-4 w-4" />
          Print
        </Button>
      )}

      <Button type="button" variant="secondary" size={size} onClick={handlePdf}>
        <Download className="h-4 w-4" />
        Export PDF
      </Button>
      <Button type="button" variant="secondary" size={size} onClick={handleExcel}>
        <FileSpreadsheet className="h-4 w-4" />
        Export Excel
      </Button>
    </div>
  );
}
