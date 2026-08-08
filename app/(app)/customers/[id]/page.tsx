"use client";

import { Suspense, use } from "react";
import { CustomerDetailModule } from "@/components/modules/customer-detail-module";

type Props = {
  params: Promise<{ id: string }>;
};

export default function CustomerDetailPage({ params }: Props) {
  const { id } = use(params);
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground">Loading…</div>
      }
    >
      <CustomerDetailModule customerId={id} />
    </Suspense>
  );
}
