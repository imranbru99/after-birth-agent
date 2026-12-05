import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { LogTable } from "@/components/tables";
import { DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All logs" };

export default async function AdminLogsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("log.read.all");
  const query = await searchParams;
  const logs = await prisma.dayLog.findMany({
    orderBy: [{ loggedOn: "desc" }, { createdAt: "desc" }],
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <div>
      <PageIntro kicker="Logs" title="Every log on this install" lede={DAY_LINE} />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/admin/logs/new">
          Add a log
        </Link>
      </p>
      <LogTable rows={logs} base="/admin/logs" />
    </div>
  );
}
