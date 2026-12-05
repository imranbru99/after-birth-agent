import { PageIntro } from "@/components/bits";
import { DayTable } from "@/components/tables";
import { canReadLog, logWhere } from "@/lib/access";
import { DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { dayEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Day numbers" };

export default async function DaysPage() {
  const user = await requireUser();
  const enabled = await dayEnabled();
  if (!canReadLog(user)) {
    return (
      <div>
        <PageIntro kicker="Day numbers" title="Ledger closed" lede={DAY_LINE} />
      </div>
    );
  }
  const logs = await prisma.dayLog.findMany({
    where: logWhere(user),
    orderBy: [{ dayNumber: "desc" }, { loggedOn: "desc" }],
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <div>
      <PageIntro
        kicker="Day numbers"
        title="Whole days since the count-from date"
        lede={`dayEnabled is ${enabled ? "on" : "off"}. When it is off, the next job skips and leaves these numbers unchanged. ${DAY_LINE}`}
      />
      <DayTable rows={logs} />
    </div>
  );
}
