import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { CountFromForm, UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { formatDay, toDateInput } from "@/lib/format";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Account" };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const person = await prisma.user.findUnique({
    where: { id },
    include: { role: true, _count: { select: { logs: true } } },
  });
  if (!person) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const canWrite = actor.role === "ADMIN" || actor.permissions.includes("users.write");
  return (
    <div>
      <PageIntro
        kicker={person.role.name}
        title={person.name}
        lede={`${person.email}. ${person._count.logs} logs. Count-from ${person.countFrom ? formatDay(person.countFrom) : "not set"}.`}
      />
      <Flash saved={query.saved} error={query.error} />
      {canWrite && (actor.role === "ADMIN" || person.role.name !== "ADMIN") ? (
        <UserForm
          id={person.id}
          name={person.name}
          email={person.email}
          phone={person.phone}
          address={person.address}
          roleId={person.roleId}
          active={person.active}
          notifyOnDay={person.notifyOnDay}
          roles={roles}
          canEditRole={actor.role === "ADMIN"}
        />
      ) : (
        <p>This admin account is visible here. Staff cannot edit it.</p>
      )}
      <h2>Count-from date</h2>
      <CountFromForm countFrom={person.countFrom ? toDateInput(person.countFrom) : ""} userId={person.id} returnTo="admin" />
      {actor.role === "ADMIN" ? (
        <form action={deleteUser} className="fields" style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={person.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Delete this account and its ledger. Staff cannot do this.</span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Staff cannot delete users.</p>
      )}
    </div>
  );
}
