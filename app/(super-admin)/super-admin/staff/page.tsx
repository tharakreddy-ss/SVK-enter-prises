"use client";

import { StaffModule } from "@/components/modules/staff-module";
import { getStaffModuleData } from "@/services/modules.service";

export default function SuperAdminStaffPage() {
  const data = getStaffModuleData();
  return <StaffModule data={data} basePath="/super-admin" />;
}
