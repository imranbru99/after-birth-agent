import Link from "next/link";
import { CLINICIAN_LINE } from "@/lib/constants";
import { dayKey, formatDay, formatSleep } from "@/lib/format";
import { Empty } from "@/components/bits";

export type LogRow = {
  id: string;
  moodScore: number;
  sleepHours: number;
  loggedOn: Date;
  note: string;
  dayNumber: number | null;
  clinicianLine: string;
  user?: { name: string; email: string };
};

export function clinicianText(line: string) {
  return line === CLINICIAN_LINE ? CLINICIAN_LINE : "—";
}

export function LogTable({ rows, base }: { rows: LogRow[]; base: string }) {
  if (rows.length === 0) return <Empty>No logs yet.</Empty>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Mood</th>
            <th>Sleep</th>
            <th>Day number</th>
            <th>Clinician line</th>
            {rows.some((row) => row.user) ? <th>Person</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`${base}/${row.id}`}>{formatDay(row.loggedOn)}</Link>
                <div className="muted">{dayKey(row.loggedOn)}</div>
              </td>
              <td>{row.moodScore}</td>
              <td>{formatSleep(row.sleepHours)}</td>
              <td>{row.dayNumber == null ? "Not filed" : <span className="day-num">{row.dayNumber}</span>}</td>
              <td>{row.clinicianLine === CLINICIAN_LINE ? <span className="clinician">{CLINICIAN_LINE}</span> : "—"}</td>
              {rows.some((item) => item.user) ? <td>{row.user ? `${row.user.name}` : "—"}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DayTable({ rows }: { rows: LogRow[] }) {
  const filed = rows.filter((row) => row.dayNumber != null);
  if (filed.length === 0) return <Empty>No day number is filed yet. Run DAY_NUMBER after a log is saved.</Empty>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Day number</th>
            <th>Calendar day</th>
            <th>Mood</th>
            <th>Sleep</th>
            <th>Clinician line</th>
            {filed.some((row) => row.user) ? <th>Person</th> : null}
          </tr>
        </thead>
        <tbody>
          {filed.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/days/${row.id}`} className="day-num">
                  {row.dayNumber}
                </Link>
              </td>
              <td>{formatDay(row.loggedOn)}</td>
              <td>{row.moodScore}</td>
              <td>{formatSleep(row.sleepHours)}</td>
              <td>{row.clinicianLine === CLINICIAN_LINE ? <span className="clinician">{CLINICIAN_LINE}</span> : "Absent"}</td>
              {filed.some((item) => item.user) ? <td>{row.user?.email || "—"}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
