"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { canManageMaterials, isSuperAdmin, type Role } from "@/lib/permissions";
import {
  materialService,
  ServiceError,
} from "@/services/material.service";
import { materialSchema } from "@/lib/validations/material";

export type ActionState = {
  error?: string;
};

async function requireMaterialAccess() {
  const session = await auth();
  if (!session?.user || !canManageMaterials(session.user.role)) {
    throw new Error("Unauthorized");
  }
  return session;
}

function materialsHome(role: Role) {
  return isSuperAdmin(role) ? "/super-admin/materials" : "/materials";
}

function parseForm(formData: FormData) {
  return materialSchema.parse({
    sku: formData.get("sku"),
    name: formData.get("name"),
    unit: formData.get("unit"),
    quantityOnHand: formData.get("quantityOnHand"),
    costPrice: formData.get("costPrice"),
    sellPrice: formData.get("sellPrice"),
    isActive: formData.get("isActive") === "true" || formData.get("isActive") === "on",
  });
}

export async function createMaterialAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireMaterialAccess();
  try {
    const data = parseForm(formData);
    await materialService.create(data);
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not create material" };
  }
  const home = materialsHome(session.user.role);
  revalidatePath("/materials");
  revalidatePath("/super-admin/materials");
  redirect(home);
}

export async function updateMaterialAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireMaterialAccess();
  try {
    const data = parseForm(formData);
    await materialService.update(id, data);
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not update material" };
  }
  const home = materialsHome(session.user.role);
  revalidatePath("/materials");
  revalidatePath("/super-admin/materials");
  redirect(home);
}
