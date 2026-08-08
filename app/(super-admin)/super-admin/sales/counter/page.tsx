import { redirect } from "next/navigation";

export default function CounterSaleRedirectPage() {
  redirect("/super-admin/place-order");
}
