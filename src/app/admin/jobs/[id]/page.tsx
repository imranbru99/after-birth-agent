import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Job" };

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: { select: { email: true } } } });
  if (!job) notFound();
  return (
    <div>
      <PageIntro kicker={job.type} title={job.status} lede={`Created ${formatWhen(job.createdAt)} by ${job.createdBy?.email || "the install"}.`} />
      <p>Attempts: {job.attempts}</p>
      <h2>Payload</h2>
      <pre>{job.payload}</pre>
      {job.result ? (
        <>
          <h2>Result</h2>
          <p>{job.result}</p>
        </>
      ) : null}
      {job.lastError ? (
        <>
          <h2>Last error</h2>
          <p className="note-bad">{job.lastError}</p>
        </>
      ) : null}
    </div>
  );
}
