"use client";

import { MaterialsCatalogModule } from "@/components/modules/materials-catalog-module";
import { getMaterialsCatalogTree } from "@/lib/mock-api/catalog";

export default function MaterialsPage() {
  const data = getMaterialsCatalogTree();
  return <MaterialsCatalogModule data={data} basePath="" />;
}
