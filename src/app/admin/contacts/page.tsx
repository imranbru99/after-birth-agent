import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Messages" title="Contact form" lede="Messages stay on this install. Fourth Week does not send email." />
      <Flash saved={query.saved} />
      <ul>
        {messages.map((message) => (
          <li key={message.id}>
            <Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link>
            <span className="muted">
              {" "}
              — {message.name}, {formatWhen(message.createdAt)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
