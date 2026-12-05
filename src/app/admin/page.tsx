import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatSleep } from "@/lib/format";
import { dayEnabled } from "@/lib/settings";
import { requireOffice } from "@/server/session";

export const metadata = { title: "Office" };

export default async function AdminHome() {
  await requireOffice();
  const [people, logs, jobs, enabled, low, steady] = await Promise.all([
    prisma.user.count(),
    prisma.dayLog.count(),
    prisma.job.count({ where: { status: "pending" } }),
    dayEnabled(),
    prisma.dayLog.findFirst({
      where: { moodScore: 2, dayNumber: 14, clinicianLine: CLINICIAN_LINE },
    }),
    prisma.dayLog.findFirst({ where: { moodScore: 7, dayNumber: 14, clinicianLine: "" } }),
  ]);
  const pair =
    Boolean(low && steady && Math.abs(low.sleepHours - 4.5) < 0.001 && Math.abs(steady.sleepHours - 7) < 0.001);

  return (
    <div>
      <PageIntro
        kicker="Office"
        title={pair ? "Day 14 is on the ledger" : "Install overview"}
        lede={
          low && steady && pair
            ? `Mood 2 files ${formatSleep(low.sleepHours)} hours with the clinician line. Mood 7 files ${formatSleep(steady.sleepHours)} hours without it. ${DAY_LINE}`
            : DAY_LINE
        }
      />
      {pair ? <p className="day-figure">14</p> : null}
      <div className="stats">
        <div className="stat">
          <b>{people}</b>
          Accounts
        </div>
        <div className="stat">
          <b>{logs}</b>
          Logs
        </div>
        <div className="stat">
          <b>{jobs}</b>
          Jobs waiting
        </div>
        <div className="stat">
          <b>{enabled ? "On" : "Off"}</b>
          dayEnabled
        </div>
      </div>
      <p>
        <Link className="btn" href="/admin/jobs">
          Run the queue
        </Link>
      </p>
    </div>
  );
}
