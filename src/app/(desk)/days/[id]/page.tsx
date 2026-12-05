import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { canViewLog } from "@/lib/access";
import { CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay, formatSleep, wholeDaysSince } from "@/lib/format";
import { clinicianLineFor } from "@/lib/jobs";
import { dayEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Filed day" };

export default async function DayDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const enabled = await dayEnabled();
  const log = await prisma.dayLog.findUnique({
    where: { id },
    include: { user: { select: { id: true, name: true, email: true, countFrom: true } } },
  });
  if (!log || !canViewLog(user, log.userId)) notFound();
  const expected = log.user.countFrom ? wholeDaysSince(log.user.countFrom, log.loggedOn) : null;
  const expectedLine = clinicianLineFor(log.moodScore);

  return (
    <div>
      <PageIntro
        kicker={log.user.email}
        title={log.dayNumber == null ? "Not filed yet" : `Day ${log.dayNumber}`}
        lede={`${formatDay(log.loggedOn)}. Mood ${log.moodScore}. Sleep ${formatSleep(log.sleepHours)} hours. ${DAY_LINE}`}
      />
      <p className="day-figure">{log.dayNumber == null ? "—" : log.dayNumber}</p>
      <p className={log.clinicianLine === CLINICIAN_LINE ? "clinician" : "muted"}>
        {log.clinicianLine === CLINICIAN_LINE ? CLINICIAN_LINE : "Clinician line absent."}
      </p>
      {log.user.countFrom ? <p>Counting from {formatDay(log.user.countFrom)}.</p> : <p>This account has no count-from date.</p>}
      {expected != null && expected >= 0 && log.dayNumber !== expected ? (
        <p>
          The dates now yield day {expected}
          {expectedLine ? `, with the line ${expectedLine}` : ", with the clinician line absent"}. The filed row stays until DAY_NUMBER runs.
        </p>
      ) : null}
      <p className="muted">{enabled ? "dayEnabled is on, so the next job can file." : "dayEnabled is off, so the next job will skip."}</p>
      <p>
        <Link className="btn" href={`/logs/${log.id}`}>
          Open the log
        </Link>
      </p>
    </div>
  );
}
