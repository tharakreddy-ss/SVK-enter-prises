"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { canManageAdmins } from "@/lib/permissions";
import {
  adminService,
  ServiceError,
} from "@/services/admin.service";
import {
  createAdminSchema,
  updateAdminSchema,
} from "@/lib/validations/admin";

export type AdminActionState = {
  error?: string;
  success?: string;
};

async function requireSuperAdmin() {
  const session = await auth();
  if (!session?.user || !canManageAdmins(session.user.role)) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function createAdminAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireSuperAdmin();
  try {
    const parsed = createAdminSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      role: "ADMIN",
    });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
    }
    await adminService.create(parsed.data);
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not create account" };
  }
  revalidatePath("/super-admin/admins");
  revalidatePath("/super-admin/dashboard");
  return { success: "Account created successfully" };
}

export async function updateAdminAction(
  id: string,
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireSuperAdmin();
  try {
    const parsed = updateAdminSchema.safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      role: formData.get("role"),
      password: formData.get("password") || "",
    });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
    }
    await adminService.update(id, parsed.data);
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not update account" };
  }
  revalidatePath("/super-admin/admins");
  revalidatePath("/super-admin/dashboard");
  return { success: "Account updated successfully" };
}

export async function toggleAdminActiveAction(
  id: string,
  isActive: boolean,
): Promise<AdminActionState> {
  await requireSuperAdmin();
  try {
    await adminService.setActive(id, isActive);
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not update status" };
  }
  revalidatePath("/super-admin/admins");
  revalidatePath("/super-admin/dashboard");
  return {
    success: isActive ? "Account activated" : "Account deactivated",
  };
}

export async function resetAdminPasswordAction(
  id: string,
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireSuperAdmin();
  try {
    const password = String(formData.get("password") ?? "");
    await adminService.resetPassword(id, password);
  } catch (error) {
    if (error instanceof ServiceError) return { error: error.message };
    if (error instanceof Error) return { error: error.message };
    return { error: "Could not reset password" };
  }
  revalidatePath("/super-admin/admins");
  return { success: "Password reset successfully" };
}
