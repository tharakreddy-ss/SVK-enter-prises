import { listEnquiries } from "@/lib/mock-api/enquiries";
import { EnquiriesModule } from "@/components/modules/enquiries-module";

export default function EnquiriesPage() {
  const rows = listEnquiries();
  return <EnquiriesModule rows={rows} />;
}
