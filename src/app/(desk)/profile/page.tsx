import { Flash, PageIntro } from "@/components/bits";
import { ProfileForm } from "@/components/forms";
import { DAY_LINE } from "@/lib/constants";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div>
      <PageIntro
        kicker="Profile"
        title={user.name}
        lede={`The count-from date has its own page. This form keeps your name and whether filings should leave a notice. ${DAY_LINE}`}
      />
      <Flash saved={query.saved} />
      <ProfileForm name={user.name} phone={user.phone} address={user.address} notifyOnDay={user.notifyOnDay} />
    </div>
  );
}
