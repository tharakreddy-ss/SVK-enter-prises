import { COMPANY } from "@/lib/constants";
import type { PrintDocumentOptions } from "@/lib/print/types";

function escapeHtml(value: string | number) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatPrintedAt(date = new Date()) {
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Build a professional A4 HTML document for browser print / Save as PDF */
export function buildPrintHtml(options: PrintDocumentOptions): string {
  const printedAt = formatPrintedAt();
  const generatedBy = options.generatedBy ?? "SVK Admin";

  const metaHtml = (options.meta ?? [])
    .map(
      (m) =>
        `<div class="meta-item"><span class="meta-label">${escapeHtml(m.label)}</span><span>${escapeHtml(m.value)}</span></div>`,
    )
    .join("");

  const summaryHtml =
    options.summary && options.summary.length
      ? `<div class="summary">${options.summary
          .map(
            (s) =>
              `<div class="summary-card"><div class="summary-label">${escapeHtml(s.label)}</div><div class="summary-value">${escapeHtml(s.value)}</div></div>`,
          )
          .join("")}</div>`
      : "";

  const sectionsHtml = options.sections
    .map((section) => {
      const head = section.columns
        .map(
          (c) =>
            `<th class="align-${c.align ?? "left"}">${escapeHtml(c.header)}</th>`,
        )
        .join("");
      const body = section.rows
        .map((row) => {
          const cells = section.columns
            .map((c) => {
              const val = row[c.key] ?? "—";
              return `<td class="align-${c.align ?? "left"}">${escapeHtml(val)}</td>`;
            })
            .join("");
          return `<tr>${cells}</tr>`;
        })
        .join("");

      return `
        <section class="section">
          ${section.title ? `<h2>${escapeHtml(section.title)}</h2>` : ""}
          <table>
            <thead><tr>${head}</tr></thead>
            <tbody>${body || `<tr><td colspan="${section.columns.length}" class="empty">No records</td></tr>`}</tbody>
          </table>
        </section>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(options.title)} · ${escapeHtml(COMPANY.legalName)}</title>
  <style>
    @page { size: A4; margin: 14mm 12mm 18mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: #0f172a;
      font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
      font-size: 11px;
      line-height: 1.45;
    }
    .header {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 12px;
      border-bottom: 2px solid #0f766e;
      margin-bottom: 14px;
    }
    .brand { display: flex; gap: 12px; align-items: flex-start; }
    .logo {
      width: 44px; height: 44px; border-radius: 10px;
      background: #0f766e; color: #fff; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px;
    }
    .company-name { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
    .muted { color: #64748b; }
    .doc-meta { text-align: right; font-size: 10px; }
    .doc-meta strong { display: block; font-size: 13px; color: #0f766e; margin-bottom: 4px; }
    h1 { font-size: 16px; margin: 0 0 4px; }
    .subtitle { color: #64748b; margin-bottom: 10px; }
    .meta-grid {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px 18px; margin: 10px 0 14px;
    }
    .meta-item { display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px dotted #e2e8f0; padding: 3px 0; }
    .meta-label { color: #64748b; }
    .summary {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px; margin: 0 0 16px;
    }
    .summary-card {
      border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px;
      background: #f8fafc;
    }
    .summary-label { font-size: 10px; color: #64748b; }
    .summary-value { font-size: 13px; font-weight: 700; margin-top: 2px; }
    .section { margin-bottom: 16px; page-break-inside: avoid; }
    .section h2 {
      font-size: 12px; margin: 0 0 8px; text-transform: uppercase;
      letter-spacing: 0.04em; color: #0f766e;
    }
    table { width: 100%; border-collapse: collapse; }
    th, td {
      border: 1px solid #e2e8f0; padding: 5px 6px; vertical-align: top;
    }
    th {
      background: #f1f5f9; text-align: left; font-size: 10px;
      text-transform: uppercase; letter-spacing: 0.03em; color: #475569;
    }
    .align-right { text-align: right; }
    .align-center { text-align: center; }
    .align-left { text-align: left; }
    .empty { text-align: center; color: #94a3b8; padding: 16px; }
    .footer {
      position: fixed; left: 0; right: 0; bottom: 0;
      display: flex; justify-content: space-between; gap: 12px;
      font-size: 9px; color: #64748b;
      padding-top: 6px; border-top: 1px solid #e2e8f0;
      background: #fff;
    }
    .page-number::after { content: counter(page); }
    @media print {
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <header class="header">
    <div class="brand">
      <div class="logo">${escapeHtml(COMPANY.logoText)}</div>
      <div>
        <div class="company-name">${escapeHtml(COMPANY.legalName)}</div>
        <div class="muted">${escapeHtml(COMPANY.tagline)}</div>
        <div class="muted">${escapeHtml(COMPANY.address)}</div>
        <div class="muted">Phone: ${escapeHtml(COMPANY.phone)} · GSTIN: ${escapeHtml(COMPANY.gstin)}</div>
      </div>
    </div>
    <div class="doc-meta">
      <strong>${escapeHtml(options.title)}</strong>
      <div>Printed: ${escapeHtml(printedAt)}</div>
      <div>${escapeHtml(COMPANY.email)}</div>
    </div>
  </header>

  ${options.subtitle ? `<div class="subtitle">${escapeHtml(options.subtitle)}</div>` : ""}
  ${metaHtml ? `<div class="meta-grid">${metaHtml}</div>` : ""}
  ${options.prefaceHtml ?? ""}
  ${summaryHtml}
  ${sectionsHtml}

  <footer class="footer">
    <div>Generated by ${escapeHtml(generatedBy)} · ${escapeHtml(COMPANY.legalName)} · Confidential</div>
    <div>Page <span class="page-number"></span></div>
  </footer>
</body>
</html>`;
}

export function openPrintWindow(html: string): boolean {
  // Do not pass `noopener` in window features — it makes window.open() return null
  // in Chromium, which was incorrectly treated as a popup block.
  const win = window.open("", "_blank", "width=980,height=720");
  if (win) {
    try {
      win.opener = null;
    } catch {
      /* ignore */
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => {
      try {
        win.print();
      } catch {
        /* ignore */
      }
    }, 250);
    return true;
  }

  // Fallback when a real popup block happens: print via a hidden iframe
  return printViaIframe(html);
}

function printViaIframe(html: string): boolean {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("title", "Print document");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
  if (!doc) {
    iframe.remove();
    return false;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => iframe.remove(), 1000);
    }
  }, 250);

  return true;
}

/** Returns true when print UI was opened successfully */
export function printDocument(options: PrintDocumentOptions): boolean {
  return openPrintWindow(buildPrintHtml(options));
}
