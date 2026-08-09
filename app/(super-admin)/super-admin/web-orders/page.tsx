import { listWebOrders } from "@/lib/mock-api/web-orders";
import { WebOrdersModule } from "@/components/modules/web-orders-module";

export default function SuperAdminWebOrdersPage() {
  return <WebOrdersModule rows={listWebOrders()} />;
}
