"use client";

import { ReportsModule } from "@/components/modules/reports-module";
import { getReportsModuleData } from "@/services/modules.service";

export default function SuperAdminReportsPage() {
  const data = getReportsModuleData();
  return <ReportsModule data={data} basePath="/super-admin" />;
}
