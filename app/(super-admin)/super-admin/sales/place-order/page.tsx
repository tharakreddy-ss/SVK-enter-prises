import { redirect } from "next/navigation";

export default function LegacyPlaceOrderRedirect() {
  redirect("/super-admin/place-order");
}
