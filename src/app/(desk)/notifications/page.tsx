import { Flash, PageIntro } from "@/components/bits";
import { DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage() {
  const user = await requireUser();
  const notices = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div>
      <PageIntro kicker="Notices" title="Filings written for you" lede={`Notices stay in the app. Fourth Week does not send email. ${DAY_LINE}`} />
      {notices.some((notice) => !notice.read) ? (
        <form action={markAllNotifications}>
          <button className="btn btn-ghost" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      <div className="stack" style={{ marginTop: "1rem" }}>
        {notices.length === 0 ? <p className="muted">No notices yet.</p> : null}
        {notices.map((notice) => (
          <article key={notice.id} className="card">
            <h2>{notice.title}</h2>
            <p>{notice.body}</p>
            <p className="muted">
              {formatWhen(notice.createdAt)} {notice.read ? "· Read" : "· Unread"}
            </p>
            {notice.read ? null : (
              <form action={markNotification}>
                <input type="hidden" name="id" value={notice.id} />
                <button className="btn btn-ghost" type="submit">
                  Mark read
                </button>
              </form>
            )}
          </article>
        ))}
      </div>
      <Flash />
    </div>
  );
}
