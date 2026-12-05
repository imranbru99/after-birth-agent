import { writeAudit } from "@/lib/audit";
import { CLINICIAN_LINE, DAY_LINE, DAY_NUMBER } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { dayKey, formatDay, formatSleep, wholeDaysSince } from "@/lib/format";
import { dayEnabled } from "@/lib/settings";

type DayPayload = { logId?: string };

export function clinicianLineFor(moodScore: number) {
  return moodScore === 0 || moodScore === 1 || moodScore === 2 ? CLINICIAN_LINE : "";
}

export function parseDayPayload(payload: string): DayPayload {
  try {
    const parsed = JSON.parse(payload) as DayPayload;
    return { logId: typeof parsed.logId === "string" ? parsed.logId : undefined };
  } catch {
    return {};
  }
}

export async function fileDayNumber(logId: string, actorId: string | null) {
  const log = await prisma.dayLog.findUnique({
    where: { id: logId },
    include: { user: { select: { id: true, name: true, email: true, notifyOnDay: true, countFrom: true } } },
  });
  if (!log) throw new Error("That log is no longer on this install.");
  if (!log.user.countFrom) throw new Error("Set a count-from date before filing a day number.");

  const dayNumber = wholeDaysSince(log.user.countFrom, log.loggedOn);
  if (dayNumber < 0) {
    throw new Error("The log day is before the count-from date. The filed day number was left unchanged.");
  }

  const clinicianLine = clinicianLineFor(log.moodScore);
  const changed = log.dayNumber !== dayNumber || log.clinicianLine !== clinicianLine;
  const filed = await prisma.dayLog.update({
    where: { id: log.id },
    data: { dayNumber, clinicianLine, filedAt: new Date() },
  });

  const sleep = formatSleep(log.sleepHours);
  const lineNote = clinicianLine ? ` ${CLINICIAN_LINE}` : " Clinician line absent.";
  const sentence = `Filed day ${dayNumber} for ${formatDay(log.loggedOn)}. Mood ${log.moodScore}. Sleep ${sleep} hours.${lineNote} ${DAY_LINE}`;

  if (changed && log.user.notifyOnDay) {
    await prisma.notification.create({
      data: {
        userId: log.user.id,
        title: `Day ${dayNumber} filed`,
        body: sentence,
      },
    });
  }

  await writeAudit(actorId, "day.file", "DayLog", filed.id, `${log.user.email} on ${dayKey(log.loggedOn)}. ${sentence}`);
  return sentence;
}

export async function applyDayNumber(payload: string, actorId: string | null) {
  const parsed = parseDayPayload(payload);
  if (!parsed.logId) throw new Error("DAY_NUMBER needs a logId.");

  const log = await prisma.dayLog.findUnique({
    where: { id: parsed.logId },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  if (!log) throw new Error("That log is no longer on this install.");

  const enabled = await dayEnabled();
  if (!enabled) {
    await writeAudit(actorId, "day.skip", "DayLog", log.id, `Skipped ${log.user.email} because dayEnabled is off.`);
    return `Skipped the log for ${log.user.name} on ${dayKey(log.loggedOn)} because dayEnabled is off. The filed day number was left unchanged. ${DAY_LINE}`;
  }

  return fileDayNumber(log.id, actorId);
}

async function samePending(logId: string) {
  const pending = await prisma.job.findMany({
    where: { type: DAY_NUMBER, status: "pending" },
    select: { payload: true },
  });
  return pending.some((job) => parseDayPayload(job.payload).logId === logId);
}

export async function enqueueDayNumber(createdById: string, logId: string, runAt = new Date()) {
  if (!logId) return null;
  if (await samePending(logId)) return null;
  return prisma.job.create({
    data: {
      type: DAY_NUMBER,
      payload: JSON.stringify({ logId }),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function enqueuePersonDays(createdById: string, userId: string) {
  const logs = await prisma.dayLog.findMany({ where: { userId }, select: { id: true } });
  let queued = 0;
  for (const log of logs) {
    const job = await enqueueDayNumber(createdById, log.id);
    if (job) queued += 1;
  }
  return queued;
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== DAY_NUMBER) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const result = await applyDayNumber(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
