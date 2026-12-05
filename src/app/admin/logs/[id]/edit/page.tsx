import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { LogForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatSleep, toDateInput } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit log" };

export default async function AdminEditLogPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("log.write.all");
  const { id } = await params;
  const log = await prisma.dayLog.findUnique({ where: { id } });
  if (!log) notFound();
  const people = await activePeople();
  return (
    <div>
      <PageIntro kicker="Edit log" title="Update this row" lede={DAY_LINE} />
      <LogForm
        id={log.id}
        moodScore={log.moodScore}
        sleepHours={formatSleep(log.sleepHours)}
        loggedOn={toDateInput(log.loggedOn)}
        note={log.note}
        userId={log.userId}
        people={people}
        returnTo="/admin/logs"
      />
    </div>
  );
}
