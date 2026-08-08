"use client";

import { SuppliersModule } from "@/components/modules/suppliers-module";
import { getSuppliersModuleData } from "@/services/modules.service";

export default function SuppliersPage() {
  const data = getSuppliersModuleData();
  return <SuppliersModule data={data} basePath="" />;
}
