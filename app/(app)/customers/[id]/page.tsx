import { notFound } from "next/navigation";
import { CustomerDetailModule } from "@/components/modules/customer-detail-module";
import { getCustomerDetail } from "@/services/modules.service";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function CustomerDetailPage({ params }: Props) {
  const { id } = await params;
  const data = getCustomerDetail(id);

  if (!data) notFound();

  return <CustomerDetailModule data={data} />;
}
