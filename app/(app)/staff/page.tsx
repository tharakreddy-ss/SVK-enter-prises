"use client";

import { StaffModule } from "@/components/modules/staff-module";
import { getStaffModuleData } from "@/services/modules.service";

export default function StaffPage() {
  const data = getStaffModuleData();
  return <StaffModule data={data} />;
}
