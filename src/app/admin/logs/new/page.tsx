import { PageIntro } from "@/components/bits";
import { LogForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { DAY_LINE } from "@/lib/constants";
import { dayKey, utcToday } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New log" };

export default async function AdminNewLogPage() {
  await requirePermission("log.write.all");
  const people = await activePeople();
  return (
    <div>
      <PageIntro kicker="New log" title="Add a log for a person" lede={DAY_LINE} />
      <LogForm people={people} returnTo="/admin/logs" loggedOn={dayKey(utcToday())} />
    </div>
  );
}
