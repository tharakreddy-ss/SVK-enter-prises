"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type SettingsActionState = {
  error?: string;
  success?: string;
};

export async function changeOwnPasswordAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const session = await auth();
  if (!session?.user?.email) {
    return { error: "You must be signed in" };
  }

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < 6) {
    return { error: "New password must be at least 6 characters" };
  }
  if (next !== confirm) {
    return { error: "New password and confirmation do not match" };
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email.toLowerCase() },
  });
  if (!user) {
    return { error: "Account not found" };
  }

  const ok = await bcrypt.compare(current, user.passwordHash);
  if (!ok) {
    return { error: "Current password is incorrect" };
  }

  const passwordHash = await bcrypt.hash(next, 10);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  revalidatePath("/super-admin/settings");
  revalidatePath("/settings");
  return { success: "Password updated successfully" };
}
