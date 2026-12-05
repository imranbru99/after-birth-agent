import { PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const userRole = roles.find((role) => role.name === "USER") || roles[0];
  return (
    <div>
      <PageIntro kicker="People" title="Create an account" lede="Staff can create a household account. Staff cannot assign another role." />
      <UserForm
        name=""
        email=""
        phone=""
        address=""
        roleId={userRole?.id || ""}
        active
        notifyOnDay
        roles={actor.role === "ADMIN" ? roles : roles.filter((role) => role.name === "USER")}
        canEditRole={actor.role === "ADMIN"}
      />
    </div>
  );
}
