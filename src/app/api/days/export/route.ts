import { NextResponse } from "next/server";
import { canReadLog, logWhere, seesAllLogs } from "@/lib/access";
import { BOUNDARY, DAY_LINE } from "@/lib/constants";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { dayKey, formatSleep } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

const statement = `${DAY_LINE} ${BOUNDARY}`;

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!canReadLog(user)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const all = seesAllLogs(user) && can(user, "export.log");
  const rows = await prisma.dayLog.findMany({
    where: { ...(all ? {} : logWhere(user)), dayNumber: { not: null } },
    orderBy: [{ dayNumber: "asc" }, { loggedOn: "asc" }],
    include: { user: { select: { email: true } } },
  });
  const csv = toCsv([
    ["logged_on", "day_number", "mood_score", "sleep_hours", "clinician_line", "email", "statement"],
    ...rows.map((row) => [
      dayKey(row.loggedOn),
      row.dayNumber ?? "",
      row.moodScore,
      formatSleep(row.sleepHours),
      row.clinicianLine,
      row.user.email,
      statement,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="fourth-week-days.csv"',
    },
  });
}
