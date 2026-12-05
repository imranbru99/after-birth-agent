import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function AdminNoticesPage() {
  await requirePermission("notifications.read");
  const notices = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { email: true } } },
  });
  return (
    <div>
      <PageIntro kicker="Notices" title="Filing notices" lede="These are the in-app notes created when a day number changes." />
      <div className="stack">
        {notices.map((notice) => (
          <article key={notice.id} className="card">
            <h2>{notice.title}</h2>
            <p>{notice.body}</p>
            <p className="muted">
              {notice.user.email} · {formatWhen(notice.createdAt)} · {notice.read ? "Read" : "Unread"}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
