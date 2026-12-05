import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { dayKey, formatDay, formatSleep, wholeDaysSince } from "@/lib/format";
import { canViewLog } from "@/lib/access";
import { deleteLog } from "@/server/log-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Log" };

export default async function LogDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const log = await prisma.dayLog.findUnique({
    where: { id },
    include: { user: { select: { id: true, name: true, email: true, countFrom: true } } },
  });
  if (!log || !canViewLog(user, log.userId)) notFound();
  const expected = log.user.countFrom ? wholeDaysSince(log.user.countFrom, log.loggedOn) : null;

  return (
    <div>
      <PageIntro
        kicker={formatDay(log.loggedOn)}
        title={`Mood ${log.moodScore}, sleep ${formatSleep(log.sleepHours)} hours`}
        lede={`${log.user.name}. ${DAY_LINE}`}
      />
      <Flash saved={query.saved} error={query.error} />
      <p className="day-figure">{log.dayNumber == null ? "—" : log.dayNumber}</p>
      <p>{log.dayNumber == null ? "DAY_NUMBER has not filed this log yet." : `Filed day number for ${dayKey(log.loggedOn)}.`}</p>
      {expected != null && log.dayNumber != null && expected !== log.dayNumber ? (
        <p>The count-from date now yields day {expected}. The filed number stays until DAY_NUMBER runs again.</p>
      ) : null}
      <p className={log.clinicianLine === CLINICIAN_LINE ? "clinician" : "muted"}>
        {log.clinicianLine === CLINICIAN_LINE ? CLINICIAN_LINE : "Clinician line absent."}
      </p>
      {log.note ? <p>{log.note}</p> : <p className="muted">No note on this log.</p>}
      <p>
        <Link className="btn" href={`/logs/${log.id}/edit`}>
          Edit log
        </Link>
      </p>
      <form action={deleteLog} className="fields">
        <input type="hidden" name="id" value={log.id} />
        <label className="check">
          <input type="checkbox" name="confirm" />
          <span>Remove this log from the ledger.</span>
        </label>
        <button className="btn btn-ghost" type="submit">
          Delete log
        </button>
      </form>
    </div>
  );
}
