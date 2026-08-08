"use client";

import { SalesModule } from "@/components/modules/sales-module";
import { getEnrichedSalesList } from "@/lib/mock-api/sales";
import { getSalesModuleData } from "@/services/modules.service";

export default function SuperAdminSalesPage() {
  const data = getSalesModuleData();
  const enrichedSales = getEnrichedSalesList();

  return (
    <SalesModule
      data={{ ...data, sales: enrichedSales }}
      basePath="/super-admin"
    />
  );
}
