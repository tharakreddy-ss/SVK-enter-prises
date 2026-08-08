"use client";

import { PlaceOrderModule } from "@/components/modules/place-order-module";
import {
  getActiveCustomersForSale,
  getSellableMaterialsTree,
} from "@/lib/mock-api/sales";

export default function SuperAdminPlaceOrderPage() {
  const customers = getActiveCustomersForSale();
  const tree = getSellableMaterialsTree();
  return <PlaceOrderModule customers={customers} tree={tree} basePath="/super-admin" />;
}
