export type PrintColumn = {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
};

export type PrintSection = {
  title?: string;
  columns: PrintColumn[];
  rows: Record<string, string | number>[];
};

export type PrintSummaryItem = {
  label: string;
  value: string;
};

export type PrintDocumentOptions = {
  /** Document title shown under company header */
  title: string;
  subtitle?: string;
  /** Optional meta lines under title (customer name, filters, etc.) */
  meta?: { label: string; value: string }[];
  summary?: PrintSummaryItem[];
  sections: PrintSection[];
  generatedBy?: string;
  /** Extra HTML block before tables (e.g. invoice header) */
  prefaceHtml?: string;
};
