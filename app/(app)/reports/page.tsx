import { ReportsModule } from "@/components/modules/reports-module";
import { getReportsModuleData } from "@/services/modules.service";

export default function ReportsPage() {
  const data = getReportsModuleData();

  return <ReportsModule data={data} />;
}
