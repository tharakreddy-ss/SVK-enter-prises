"use client";

import { getPricingModuleData } from "@/services/modules.service";
import { PricingModule } from "@/components/modules/pricing-module";

export default function PricingPage() {
  const data = getPricingModuleData();
  return <PricingModule data={data} />;
}
