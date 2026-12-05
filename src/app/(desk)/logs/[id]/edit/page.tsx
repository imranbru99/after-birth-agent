import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { LogForm } from "@/components/forms";
import { activePeople, canEditLog, canWriteAllLogs } from "@/lib/access";
import { DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatSleep, toDateInput } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Edit log" };

export default async function EditLogPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const log = await prisma.dayLog.findUnique({ where: { id } });
  if (!log || !canEditLog(user, log.userId)) notFound();
  const people = canWriteAllLogs(user) ? await activePeople() : [];
  return (
    <div>
      <PageIntro kicker="Edit log" title="Update this row" lede={`Saving queues DAY_NUMBER again. ${DAY_LINE}`} />
      <LogForm
        id={log.id}
        moodScore={log.moodScore}
        sleepHours={formatSleep(log.sleepHours)}
        loggedOn={toDateInput(log.loggedOn)}
        note={log.note}
        userId={log.userId}
        people={people}
      />
    </div>
  );
}
