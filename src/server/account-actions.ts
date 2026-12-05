"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditLog, canWriteLog, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { dayKey, isFutureDay, parseDay } from "@/lib/format";
import { enqueuePersonDays } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const notifyOnDay = formData.get("notifyOnDay") === "on";
  if (name.length < 2) return { error: "Enter the name you want on the ledger." };

  await prisma.user.update({
    where: { id: actor.id },
    data: { name, phone, address, notifyOnDay },
  });
  await writeAudit(actor.id, "profile.update", "User", actor.id, "Updated profile details.");
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  redirect("/profile?saved=1");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  if (next.length < 8 || next.length > 72) return { error: "Use a new password of 8 to 72 characters." };
  const user = await prisma.user.findUnique({ where: { id: actor.id } });
  if (!user) return { error: "Account not found." };
  const match = await bcrypt.compare(current, user.passwordHash);
  if (!match) return { error: "The current password does not match." };
  await prisma.user.update({
    where: { id: actor.id },
    data: { passwordHash: await bcrypt.hash(next, 10) },
  });
  await writeAudit(actor.id, "profile.password", "User", actor.id, "Changed password.");
  redirect("/settings?saved=1");
}

export async function saveCountFrom(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteLog(actor)) return { error: "You cannot edit this ledger." };
  const ownerId = await resolveOwnerId(actor, String(formData.get("userId") || ""));
  if (!ownerId) return { error: "Choose a person who still has an account." };
  if (!canEditLog(actor, ownerId)) return { error: "You cannot set that count-from date." };

  const countFrom = parseDay(String(formData.get("countFrom") || ""));
  if (!countFrom) return { error: "Enter the day you choose to count from." };
  if (isFutureDay(countFrom)) return { error: "The count-from date cannot be later than today." };
  if (countFrom.getUTCFullYear() < 2000) return { error: "Fourth Week keeps count-from dates from 2000 onward." };

  await prisma.user.update({ where: { id: ownerId }, data: { countFrom } });
  const queued = await enqueuePersonDays(actor.id, ownerId);
  await writeAudit(actor.id, "countfrom.set", "User", ownerId, `Count-from ${dayKey(countFrom)}. Queued ${queued} DAY_NUMBER jobs.`);
  revalidatePath("/count-from");
  revalidatePath("/dashboard");
  revalidatePath("/days");
  revalidatePath("/logs");
  revalidatePath("/admin/users");
  const returnTo = formData.get("returnTo") === "admin" ? `/admin/users/${ownerId}?saved=1` : "/count-from?saved=1";
  redirect(returnTo);
}

export async function markNotification(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const notice = await prisma.notification.findUnique({ where: { id } });
  if (!notice || notice.userId !== actor.id) redirect("/notifications");
  await prisma.notification.update({ where: { id }, data: { read: true } });
  revalidatePath("/notifications");
  redirect("/notifications");
}

export async function markAllNotifications() {
  const actor = await requireUser();
  await prisma.notification.updateMany({ where: { userId: actor.id, read: false }, data: { read: true } });
  revalidatePath("/notifications");
  redirect("/notifications");
}
