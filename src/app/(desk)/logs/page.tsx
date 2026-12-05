import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { LogTable } from "@/components/tables";
import { canReadLog, logWhere } from "@/lib/access";
import { DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Logs" };

export default async function LogsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  if (!canReadLog(user)) {
    return (
      <div>
        <PageIntro kicker="Logs" title="Ledger closed" lede={DAY_LINE} />
      </div>
    );
  }
  const logs = await prisma.dayLog.findMany({
    where: logWhere(user),
    orderBy: [{ loggedOn: "desc" }, { createdAt: "desc" }],
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <div>
      <PageIntro
        kicker="Logs"
        title="Mood scores and sleep hours"
        lede={`Each row stores a score from 0 to 10 and sleep hours to one decimal. The day number appears after DAY_NUMBER runs. ${DAY_LINE}`}
      />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/logs/new">
          Add a log
        </Link>
      </p>
      <LogTable rows={logs} base="/logs" />
    </div>
  );
}
