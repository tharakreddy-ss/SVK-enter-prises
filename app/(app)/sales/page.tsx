import { SalesModule } from "@/components/modules/sales-module";
import { mockDb } from "@/lib/mock-db";
import { getSalesModuleData } from "@/services/modules.service";

export default function SalesPage() {
  const data = getSalesModuleData();

  const customerMap = new Map(mockDb.customers.map((c) => [c.id, c.name]));
  const materialMap = new Map(mockDb.materials.map((m) => [m.id, m.name]));

  const enrichedSales = data.sales.map((sale) => ({
    ...sale,
    customerName: customerMap.get(sale.customerId) ?? "Unknown",
    materialName: materialMap.get(sale.materialId) ?? "Unknown",
  }));

  return <SalesModule data={{ ...data, sales: enrichedSales }} />;
}
