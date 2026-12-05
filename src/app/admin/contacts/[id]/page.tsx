import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Message" };

export default async function ContactDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission("messages.read");
  const { id } = await params;
  const query = await searchParams;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <div>
      <PageIntro kicker={message.email} title={message.subject} lede={`${message.name} · ${formatWhen(message.createdAt)}`} />
      <Flash error={query.error} />
      <p>{message.message}</p>
      <form action={deleteMessage} className="fields">
        <input type="hidden" name="id" value={message.id} />
        <label className="check">
          <input type="checkbox" name="confirm" />
          <span>Remove this message.</span>
        </label>
        <button className="btn btn-ghost" type="submit">
          Delete message
        </button>
      </form>
    </div>
  );
}
