import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { DAY_LINE, DAY_NUMBER } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { dayEnabled } from "@/lib/settings";
import { enqueueDays, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; failed?: string; queued?: string }>;
}) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, people, enabled] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { createdBy: { select: { email: true } } } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    dayEnabled(),
  ]);
  const canRun = actor.role === "ADMIN" || actor.permissions.includes("jobs.process");
  return (
    <div>
      <PageIntro
        kicker="Jobs"
        title="DAY_NUMBER queue"
        lede={`dayEnabled is ${enabled ? "on" : "off"}. When it is off, a due job skips and leaves the filed day number unchanged. ${DAY_LINE}`}
      />
      <Flash
        saved={query.saved}
        error={query.error}
        processed={query.processed}
        completed={query.completed}
        failed={query.failed}
        queued={query.queued}
      />
      {canRun ? (
        <form action={processJobs}>
          <button className="btn" type="submit">
            Run due jobs
          </button>
        </form>
      ) : null}
      {canRun ? (
        <>
          <h2>Queue a person</h2>
          <form action={enqueueDays} className="fields">
            <label>
              Person
              <select name="userId" required>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name} ({person.email})
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-ghost" type="submit">
              Enqueue {DAY_NUMBER}
            </button>
          </form>
        </>
      ) : null}
      <div className="table-wrap" style={{ marginTop: "1rem" }}>
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Status</th>
              <th>Type</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{formatWhen(job.createdAt)}</Link>
                </td>
                <td>{job.status}</td>
                <td>{job.type}</td>
                <td>{job.createdBy?.email || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
