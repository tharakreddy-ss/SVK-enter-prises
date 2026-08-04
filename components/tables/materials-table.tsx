import Link from "next/link";
import { formatCurrency, formatNumber } from "@/lib/helpers";
import { Badge } from "@/components/ui/badge";
import type { Material } from "@prisma/client";

type Props = {
  materials: Material[];
};

export function MaterialsTable({ materials }: Props) {
  if (materials.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-500">
        No materials yet. Add your first SKU to start tracking stock.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">SKU</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Stock</th>
            <th className="px-4 py-3">Cost</th>
            <th className="px-4 py-3">Sell</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {materials.map((m) => (
            <tr key={m.id} className="hover:bg-slate-50/80">
              <td className="px-4 py-3 font-mono text-xs text-slate-600">
                {m.sku}
              </td>
              <td className="px-4 py-3 font-medium text-slate-900">{m.name}</td>
              <td className="px-4 py-3 text-slate-700">
                {formatNumber(m.quantityOnHand)} {m.unit}
              </td>
              <td className="px-4 py-3 text-slate-700">
                {formatCurrency(m.costPrice)}
              </td>
              <td className="px-4 py-3 text-slate-700">
                {formatCurrency(m.sellPrice)}
              </td>
              <td className="px-4 py-3">
                <Badge active={m.isActive}>
                  {m.isActive ? "Active" : "Inactive"}
                </Badge>
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/materials/${m.id}/edit`}
                  className="font-medium text-teal-700 hover:text-teal-900"
                >
                  Edit
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
