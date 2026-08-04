"use client";

import { getMaterialsModuleData } from "@/services/modules.service";
import { MaterialsModule } from "@/components/modules/materials-module";

export default function MaterialsPage() {
  const data = getMaterialsModuleData();
  return <MaterialsModule data={data} />;
}
