"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import {
  clearCustomerSession,
  customerPinForPhone,
  findCustomerByPhone,
  getCustomerSession,
  setCustomerSession,
} from "@/lib/customer-auth";
import { mockDb } from "@/lib/mock-db";
import {
  createWebOrder,
  listWebOrders,
  listWebOrdersForCustomer,
  getCustomerPurchaseHistory,
  updateWebOrderStatus,
  webOrderSubmitSchema,
} from "@/lib/mock-api/web-orders";
import type { WebOrderStatus } from "@/types/dashboard";
import { hydrateMockDbFromMongo, withMockDbRead, withMockDbWrite } from "@/lib/mock-db/persist";

export type CustomerActionState = {
  error?: string;
  success?: boolean;
  reference?: string;
};

export async function customerSignInAction(
  _prev: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const phone = String(formData.get("phone") ?? "").trim();
  const pin = String(formData.get("pin") ?? "").trim();
  await hydrateMockDbFromMongo();
  const customer = findCustomerByPhone(phone);
  if (!customer || customer.status !== "Active") {
    return { error: "No active customer found for this phone." };
  }
  if (pin !== customerPinForPhone(customer.phone)) {
    return { error: "Incorrect PIN. Use the last 4 digits of your phone." };
  }
  await setCustomerSession(customer.id);
  revalidatePath("/", "layout");
  return { success: true };
}

export async function customerSignOutAction() {
  await clearCustomerSession();
  revalidatePath("/", "layout");
}

export async function updateCustomerProfileAction(
  _prev: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const session = await getCustomerSession();
  if (!session) return { error: "Please sign in first." };

  const name = String(formData.get("name") ?? "").trim();
  const village = String(formData.get("village") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const gst = String(formData.get("gst") ?? "").trim();

  if (name.length < 2) return { error: "Name is required." };

  await withMockDbWrite(["customers"], () => {
    mockDb.customers = mockDb.customers.map((c) =>
      c.id === session.id
        ? {
            ...c,
            name,
            village: village || c.village,
            address: address || c.address,
            email: email || c.email,
            gst: gst || c.gst,
          }
        : c,
    );
  });

  revalidatePath("/profile");
  revalidatePath("/orders");
  return { success: true };
}

function parseLines(formData: FormData) {
  const raw = formData.get("linesJson");
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((row) => ({
      materialId: String((row as { materialId?: string }).materialId ?? ""),
      quantity: Number((row as { quantity?: number }).quantity ?? 0),
    }));
  } catch {
    return [];
  }
}

export async function submitWebOrderAction(
  _prev: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const session = await getCustomerSession();
  if (!session) {
    return { error: "Sign in to place a material order." };
  }

  try {
    const parsed = webOrderSubmitSchema.parse({
      customerId: session.id,
      notes: formData.get("notes") || "",
      lines: parseLines(formData),
    });
    const order = await withMockDbWrite(
      ["webOrders", "notifications"],
      () => createWebOrder(parsed),
    );
    revalidatePath("/orders");
    revalidatePath("/web-orders");
    revalidatePath("/super-admin/web-orders");
    revalidatePath("/enquiries");
    return { success: true, reference: order.reference };
  } catch (error) {
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not place order" };
  }
}

export async function getMyOrdersAction() {
  const session = await getCustomerSession();
  if (!session) return [];
  return withMockDbRead(() => listWebOrdersForCustomer(session.id));
}

export async function getMyHistoryAction() {
  const session = await getCustomerSession();
  if (!session) return [];
  return withMockDbRead(() => getCustomerPurchaseHistory(session.id));
}

export async function listWebOrdersStaffAction() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return withMockDbRead(() => listWebOrders());
}

export async function updateWebOrderStatusAction(
  id: string,
  status: WebOrderStatus,
) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  const row = await withMockDbWrite(["webOrders"], () =>
    updateWebOrderStatus(id, status),
  );
  revalidatePath("/web-orders");
  revalidatePath("/super-admin/web-orders");
  revalidatePath("/orders");
  return row;
}
