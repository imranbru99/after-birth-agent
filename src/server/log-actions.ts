"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditLog, canWriteLog, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { dayKey, formatSleep, wholeDaysSince } from "@/lib/format";
import { enqueueDayNumber } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseLog } from "@/lib/validators";
import { requireUser } from "@/server/session";

function touchLedger() {
  revalidatePath("/dashboard");
  revalidatePath("/logs");
  revalidatePath("/days");
  revalidatePath("/calendar");
  revalidatePath("/admin");
  revalidatePath("/admin/logs");
  revalidatePath("/admin/days");
  revalidatePath("/admin/jobs");
}

function deskOrOffice(returnTo: FormDataEntryValue | null, id: string) {
  return returnTo === "/admin/logs" ? `/admin/logs/${id}` : `/logs/${id}`;
}

export async function saveLog(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteLog(actor)) return { error: "You cannot edit this ledger." };
  const parsed = parseLog(formData);
  if (!parsed.ok) {
    if ("crisis" in parsed) redirect("/matter");
    return { error: parsed.error };
  }

  const id = String(formData.get("id") || "");
  const returnTo = formData.get("returnTo");
  const ownerId = await resolveOwnerId(actor, String(formData.get("userId") || ""));
  if (!ownerId) return { error: "Choose a person who still has an account." };

  const owner = await prisma.user.findUnique({ where: { id: ownerId }, select: { countFrom: true, email: true } });
  if (!owner?.countFrom) return { error: "Enter the day you choose to count from before adding a log." };
  if (wholeDaysSince(owner.countFrom, parsed.data.loggedOn) < 0) {
    return { error: "That day is before the date you count from." };
  }

  const { moodScore, sleepHours, loggedOn, note } = parsed.data;
  const detail = `${owner.email}: mood ${moodScore}, sleep ${formatSleep(sleepHours)}, day ${dayKey(loggedOn)}.`;

  if (id) {
    const existing = await prisma.dayLog.findUnique({ where: { id } });
    if (!existing || !canEditLog(actor, existing.userId)) return { error: "That log is not in your ledger." };
    await prisma.dayLog.update({
      where: { id },
      data: { userId: ownerId, moodScore, sleepHours, loggedOn, note },
    });
    await writeAudit(actor.id, "log.update", "DayLog", id, detail);
    await enqueueDayNumber(actor.id, id);
    touchLedger();
    redirect(`${deskOrOffice(returnTo, id)}?saved=1`);
  }

  const created = await prisma.dayLog.create({
    data: { userId: ownerId, moodScore, sleepHours, loggedOn, note },
  });
  await writeAudit(actor.id, "log.create", "DayLog", created.id, detail);
  await enqueueDayNumber(actor.id, created.id);
  touchLedger();
  redirect(`${deskOrOffice(returnTo, created.id)}?saved=1`);
}

export async function deleteLog(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const returnTo = formData.get("returnTo") === "/admin/logs" ? "/admin/logs" : "/logs";
  if (formData.get("confirm") !== "on") redirect(`${returnTo}/${id}?error=confirm`);
  const existing = await prisma.dayLog.findUnique({ where: { id } });
  if (!existing || !canEditLog(actor, existing.userId)) redirect(returnTo);
  await prisma.dayLog.delete({ where: { id } });
  await writeAudit(actor.id, "log.delete", "DayLog", id, `Removed a log on ${dayKey(existing.loggedOn)}.`);
  touchLedger();
  redirect(`${returnTo}?saved=1`);
}
