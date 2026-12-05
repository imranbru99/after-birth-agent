import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireOffice } from "@/server/session";

export const metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  await requireOffice();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  return (
    <div>
      <PageIntro kicker="Permissions" title="What each key allows" lede="Deleting users and editing roles stay off the staff role. Server actions refuse those posts from staff." />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Name</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => (
              <tr key={permission.id}>
                <td>{permission.key}</td>
                <td>{permission.name}</td>
                <td>{permission.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
