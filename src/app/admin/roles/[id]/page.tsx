import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { saveRole } from "@/server/admin-actions";
import { requireOffice } from "@/server/session";

export const metadata = { title: "Role" };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const actor = await requireOffice();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <div>
      <PageIntro kicker="Role" title={role.name} lede={role.description} />
      <Flash saved={query.saved} error={query.error} />
      {actor.role === "ADMIN" ? (
        <form action={saveRole} className="fields">
          <input type="hidden" name="id" value={role.id} />
          <label>
            Description
            <textarea name="description" defaultValue={role.description} />
          </label>
          <fieldset>
            <legend>Permissions</legend>
            {permissions.map((permission) => (
              <label key={permission.id} className="check">
                <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={held.has(permission.id)} />
                <span>
                  {permission.name}
                  <span className="muted"> — {permission.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <button className="btn" type="submit">
            Save role
          </button>
        </form>
      ) : (
        <div>
          <p>Staff cannot edit roles.</p>
          <ul>
            {permissions.filter((permission) => held.has(permission.id)).map((permission) => (
              <li key={permission.id}>{permission.name}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
