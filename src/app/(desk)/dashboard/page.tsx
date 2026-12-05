import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { DayTable, LogTable } from "@/components/tables";
import { canReadLog, logWhere } from "@/lib/access";
import { CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay, formatSleep } from "@/lib/format";
import { parseDayPayload } from "@/lib/jobs";
import { dayEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const enabled = await dayEnabled();
  if (!canReadLog(user)) {
    return (
      <div>
        <PageIntro kicker="Dashboard" title="Ledger closed" lede={DAY_LINE} />
        <p>Your role cannot read a ledger.</p>
      </div>
    );
  }

  const where = logWhere(user);
  const [logs, pendingJobs, mine, ownedIds] = await Promise.all([
    prisma.dayLog.findMany({
      where,
      orderBy: [{ loggedOn: "desc" }, { createdAt: "desc" }],
      take: 8,
      include: { user: { select: { name: true, email: true, countFrom: true } } },
    }),
    prisma.job.findMany({ where: { type: "DAY_NUMBER", status: "pending" }, select: { payload: true } }),
    prisma.user.findUnique({ where: { id: user.id }, select: { countFrom: true } }),
    prisma.dayLog.findMany({ where: { userId: user.id }, select: { id: true } }),
  ]);

  const ownIds = new Set(ownedIds.map((log) => log.id));
  const waiting = pendingJobs.filter((job) => {
    const parsed = parseDayPayload(job.payload);
    if (!parsed.logId) return false;
    return user.role === "USER" ? ownIds.has(parsed.logId) : true;
  }).length;

  const low = logs.find(
    (log) =>
      log.moodScore === 2 &&
      log.dayNumber === 14 &&
      log.clinicianLine === CLINICIAN_LINE &&
      Math.abs(log.sleepHours - 4.5) < 0.001,
  );
  const steady = logs.find(
    (log) => log.moodScore === 7 && log.dayNumber === 14 && log.clinicianLine === "" && Math.abs(log.sleepHours - 7) < 0.001,
  );

  return (
    <div>
      <PageIntro
        kicker="Dashboard"
        title={low && steady ? "Day 14 is filed twice" : "Your day ledger"}
        lede={
          low && steady
            ? `Mood 2 with ${formatSleep(low.sleepHours)} hours includes the clinician line. Mood 7 with ${formatSleep(steady.sleepHours)} hours on the same day number does not. ${DAY_LINE}`
            : `Recent logs and filed day numbers. ${DAY_LINE}`
        }
      />
      {low && steady ? <p className="day-figure">14</p> : null}
      <div className="stats">
        <div className="stat">
          <b>{mine?.countFrom ? formatDay(mine.countFrom) : "Not set"}</b>
          Your count-from date
        </div>
        <div className="stat">
          <b>{logs.length}</b>
          Recent logs shown
        </div>
        <div className="stat">
          <b>{waiting}</b>
          DAY_NUMBER jobs waiting
        </div>
        <div className="stat">
          <b>{enabled ? "On" : "Off"}</b>
          dayEnabled {enabled ? "files day numbers" : "makes the job skip"}
        </div>
      </div>
      <h2>Filed day numbers</h2>
      <DayTable rows={logs} />
      <h2>Logs</h2>
      <LogTable rows={logs} base="/logs" />
      <p>
        <Link className="btn" href="/logs/new">
          Add a log
        </Link>
      </p>
    </div>
  );
}
