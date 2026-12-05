import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { canReadLog, logWhere } from "@/lib/access";
import { CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { monthCells, monthLabel, parseMonth, shiftMonth, utcToday } from "@/lib/format";
import { requireUser } from "@/server/session";

const HEADS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  if (!canReadLog(user)) {
    return (
      <div>
        <PageIntro kicker="Calendar" title="Ledger closed" lede={DAY_LINE} />
      </div>
    );
  }
  const today = utcToday();
  const { year, month } = parseMonth(query.month, today);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  const logs = await prisma.dayLog.findMany({
    where: { ...logWhere(user), loggedOn: { gte: start, lt: end } },
    orderBy: { createdAt: "asc" },
  });
  const byDay = new Map<string, typeof logs>();
  for (const log of logs) {
    const key = log.loggedOn.toISOString().slice(0, 10);
    const list = byDay.get(key) || [];
    list.push(log);
    byDay.set(key, list);
  }
  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);
  const cells = monthCells(year, month);

  return (
    <div>
      <PageIntro
        kicker="Calendar"
        title={monthLabel(year, month)}
        lede={`A navy figure is a filed day number. Logged means the row is saved and DAY_NUMBER has not written it yet. ${DAY_LINE}`}
      />
      <p style={{ display: "flex", gap: "0.6rem" }}>
        <Link className="btn btn-ghost" href={`/calendar?month=${prev.year}-${String(prev.month).padStart(2, "0")}`}>
          Previous
        </Link>
        <Link className="btn btn-ghost" href={`/calendar?month=${next.year}-${String(next.month).padStart(2, "0")}`}>
          Next
        </Link>
      </p>
      <div className="cal" aria-label={monthLabel(year, month)}>
        {HEADS.map((head) => (
          <div key={head} className="cal-head">
            {head}
          </div>
        ))}
        {cells.map((cell, index) => {
          if (!cell.iso || cell.day == null) return <div key={`empty-${index}`} className="cal-cell cal-empty" />;
          const dayLogs = byDay.get(cell.iso) || [];
          const filed = dayLogs.find((log) => log.dayNumber != null);
          const clinician = dayLogs.some((log) => log.clinicianLine === CLINICIAN_LINE);
          const href = dayLogs[0] ? `/logs/${dayLogs[0].id}` : "/logs";
          return (
            <Link key={cell.iso} href={dayLogs.length ? href : "/logs/new"} className="cal-cell">
              <span>{cell.day}</span>
              {filed ? <div className="day-num">{filed.dayNumber}</div> : dayLogs.length ? <div>Logged</div> : null}
              {clinician ? <div className="clinician">Contact your clinician.</div> : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
