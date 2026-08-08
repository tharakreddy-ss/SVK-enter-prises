"use client";

import { CustomersModule } from "@/components/modules/customers-module";
import { getCustomersModuleData } from "@/services/modules.service";

export default function SuperAdminCustomersPage() {
  const data = getCustomersModuleData();
  return <CustomersModule data={data} basePath="/super-admin" />;
}
