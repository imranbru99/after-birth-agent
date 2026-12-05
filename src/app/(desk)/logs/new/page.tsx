import { PageIntro } from "@/components/bits";
import { LogForm } from "@/components/forms";
import { activePeople, canWriteAllLogs, canWriteLog } from "@/lib/access";
import { DAY_LINE } from "@/lib/constants";
import { utcToday, dayKey } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "New log" };

export default async function NewLogPage() {
  const user = await requireUser();
  if (!canWriteLog(user)) {
    return (
      <div>
        <PageIntro kicker="New log" title="You cannot add a log" lede={DAY_LINE} />
      </div>
    );
  }
  const people = canWriteAllLogs(user) ? await activePeople() : [];
  return (
    <div>
      <PageIntro
        kicker="New log"
        title="Write a mood score and sleep hours"
        lede={`Sleep hours use one decimal, such as 4.5 or 7.0. A note is optional. ${DAY_LINE}`}
      />
      <LogForm people={people} userId={user.id} loggedOn={dayKey(utcToday())} />
    </div>
  );
}
