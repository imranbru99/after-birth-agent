import { PageIntro } from "@/components/bits";
import { DayTable } from "@/components/tables";
import { DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { dayEnabled } from "@/lib/settings";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Day numbers" };

export default async function AdminDaysPage() {
  await requirePermission("log.read.all");
  const [logs, enabled] = await Promise.all([
    prisma.dayLog.findMany({
      orderBy: [{ dayNumber: "desc" }, { loggedOn: "desc" }],
      include: { user: { select: { name: true, email: true } } },
    }),
    dayEnabled(),
  ]);
  return (
    <div>
      <PageIntro
        kicker="Day numbers"
        title="Filed counts"
        lede={`dayEnabled is ${enabled ? "on" : "off"}. ${DAY_LINE}`}
      />
      <DayTable rows={logs} />
    </div>
  );
}
