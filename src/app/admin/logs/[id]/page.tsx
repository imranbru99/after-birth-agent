import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay, formatSleep } from "@/lib/format";
import { deleteLog } from "@/server/log-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Log" };

export default async function AdminLogPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requirePermission("log.read.all");
  const { id } = await params;
  const query = await searchParams;
  const log = await prisma.dayLog.findUnique({ where: { id }, include: { user: true } });
  if (!log) notFound();
  return (
    <div>
      <PageIntro
        kicker={log.user.email}
        title={`Mood ${log.moodScore}, sleep ${formatSleep(log.sleepHours)} hours`}
        lede={`${formatDay(log.loggedOn)}. ${DAY_LINE}`}
      />
      <Flash saved={query.saved} error={query.error} />
      <p className="day-figure">{log.dayNumber == null ? "—" : log.dayNumber}</p>
      <p className={log.clinicianLine === CLINICIAN_LINE ? "clinician" : "muted"}>
        {log.clinicianLine === CLINICIAN_LINE ? CLINICIAN_LINE : "Clinician line absent."}
      </p>
      {log.note ? <p>{log.note}</p> : <p className="muted">No note on this log.</p>}
      <p>
        <Link className="btn" href={`/admin/logs/${log.id}/edit`}>
          Edit log
        </Link>
      </p>
      <form action={deleteLog} className="fields">
        <input type="hidden" name="id" value={log.id} />
        <input type="hidden" name="returnTo" value="/admin/logs" />
        <label className="check">
          <input type="checkbox" name="confirm" />
          <span>Remove this log.</span>
        </label>
        <button className="btn btn-ghost" type="submit">
          Delete log
        </button>
      </form>
    </div>
  );
}
