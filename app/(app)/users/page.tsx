import { UsersModule } from "@/components/modules/users-module";
import { getUsersModuleData } from "@/services/modules.service";

export default function UsersPage() {
  const data = getUsersModuleData();

  return <UsersModule data={data} />;
}
