import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "People" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("users.read");
  const query = await searchParams;
  const people = await prisma.user.findMany({ orderBy: { name: "asc" }, include: { role: true, _count: { select: { logs: true } } } });
  return (
    <div>
      <PageIntro kicker="People" title="Accounts on this install" lede="Staff can edit household details. Staff cannot edit roles or delete users." />
      <Flash saved={query.saved} />
      <p>
        <Link className="btn" href="/admin/users/new">
          Add an account
        </Link>
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Logs</th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id}>
                <td>
                  <Link href={`/admin/users/${person.id}`}>{person.name}</Link>
                </td>
                <td>{person.email}</td>
                <td>{person.role.name}</td>
                <td>{person._count.logs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
