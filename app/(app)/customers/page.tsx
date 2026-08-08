"use client";

import { CustomersModule } from "@/components/modules/customers-module";
import { getCustomersModuleData } from "@/services/modules.service";

export default function CustomersPage() {
  const data = getCustomersModuleData();
  return <CustomersModule data={data} />;
}
