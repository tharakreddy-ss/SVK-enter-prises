"use client";

import { LedgerModule } from "@/components/modules/ledger-module";
import { getLedgerModuleData } from "@/services/modules.service";

export default function SuperAdminLedgerPage() {
  const data = getLedgerModuleData();
  return <LedgerModule data={data} basePath="/super-admin" />;
}
