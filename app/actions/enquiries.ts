"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import {
  createEnquiry,
  getEnquiryByReference,
  findEnquiriesByPhone,
  listEnquiries,
  updateEnquiryStatus,
} from "@/lib/mock-api/enquiries";
import { enquirySubmitSchema } from "@/lib/validations/enquiry";
import type { WebEnquiryStatus } from "@/types/dashboard";
import { withMockDbRead, withMockDbWrite } from "@/lib/mock-db/persist";

export type EnquiryActionState = {
  error?: string;
  success?: boolean;
  reference?: string;
};

function parseLines(formData: FormData) {
  const raw = formData.get("linesJson");
  if (!raw || typeof raw !== "string" || !raw.trim()) return [];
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

export async function submitEnquiryAction(
  _prev: EnquiryActionState,
  formData: FormData,
): Promise<EnquiryActionState> {
  try {
    const parsed = enquirySubmitSchema.parse({
      name: formData.get("name"),
      phone: formData.get("phone"),
      email: formData.get("email") || "",
      village: formData.get("village") || "",
      message: formData.get("message"),
      source: formData.get("source") || "contact",
      lines: parseLines(formData),
    });
    const enquiry = await withMockDbWrite(
      ["enquiries", "notifications"],
      () => createEnquiry(parsed),
    );
    revalidatePath("/enquiries");
    revalidatePath("/super-admin/enquiries");
    return { success: true, reference: enquiry.reference };
  } catch (error) {
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not submit enquiry" };
  }
}

export async function lookupEnquiryAction(input: {
  reference?: string;
  phone?: string;
}) {
  const reference = input.reference?.trim();
  const phone = input.phone?.trim();

  if (reference) {
    const row = await withMockDbRead(() => getEnquiryByReference(reference));
    return row ? [row] : [];
  }
  if (phone && phone.replace(/\D/g, "").length >= 10) {
    return withMockDbRead(() => findEnquiriesByPhone(phone));
  }
  return [];
}

export async function listEnquiriesAction() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return withMockDbRead(() => listEnquiries());
}

export async function updateEnquiryStatusAction(
  id: string,
  status: WebEnquiryStatus,
) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  const row = await withMockDbWrite(["enquiries"], () =>
    updateEnquiryStatus(id, status),
  );
  revalidatePath("/enquiries");
  revalidatePath("/super-admin/enquiries");
  return row;
}
