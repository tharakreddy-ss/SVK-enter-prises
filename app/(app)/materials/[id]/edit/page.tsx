import Link from "next/link";
import { notFound } from "next/navigation";
import { MaterialForm } from "@/components/forms/material-form";
import { materialService } from "@/services/material.service";
import { mockDb } from "@/lib/mock-db";
import { ModuleHeader } from "@/components/layout/module-header";
import { formatINR } from "@/lib/mock-db/utils";
import { toInventoryRow } from "@/services/modules.service";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditMaterialPage({ params }: Props) {
  const { id } = await params;
  const prismaMaterial = await materialService.getById(id).catch(() => null);
  const mockMaterial = mockDb.materials.find((m) => m.id === id);

  if (!prismaMaterial && !mockMaterial) notFound();

  if (mockMaterial && !prismaMaterial) {
    const row = toInventoryRow(mockMaterial);
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <ModuleHeader
          title={`Edit ${row.name}`}
          description="Mock inventory record — connect to PostgreSQL to persist changes."
          breadcrumbs={[
            { label: "Materials", href: "/materials" },
            { label: row.name },
          ]}
        />
        <div className="grid gap-4 rounded-xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] md:grid-cols-2">
          <Field label="Brand" value={row.brand} />
          <Field label="Supplier" value={row.supplier} />
          <Field label="Purchase Price" value={formatINR(row.purchasePrice)} />
          <Field label="Selling Price" value={formatINR(row.sellingPrice)} />
          <Field label="Opening Stock" value={String(row.openingStock)} />
          <Field label="Remaining Stock" value={String(row.remainingStock)} />
          <Field label="Sold Stock" value={String(row.soldStock)} />
          <Field label="GST" value={`${row.gstPercent}%`} />
          <div className="md:col-span-2">
            <Link href="/materials" className="text-sm font-medium text-primary hover:underline">
              ← Back to materials
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-6">
        <Link
          href="/materials"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Materials
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
          Edit material
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update stock, pricing, or status for {prismaMaterial!.sku}
        </p>
      </div>
      <div className="rounded-xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
        <MaterialForm material={prismaMaterial!} />
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-sm font-medium">{value}</div>
    </div>
  );
}
