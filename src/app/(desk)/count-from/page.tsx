import { Flash, PageIntro } from "@/components/bits";
import { CountFromForm } from "@/components/forms";
import { DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay, toDateInput } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Count-from date" };

export default async function CountFromPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const person = await prisma.user.findUnique({ where: { id: user.id }, select: { countFrom: true } });
  const countFrom = person?.countFrom ? toDateInput(person.countFrom) : "";
  return (
    <div>
      <PageIntro
        kicker="Count-from date"
        title="One date for this account"
        lede={
          person?.countFrom
            ? `You are counting from ${formatDay(person.countFrom)}. Saving a different day replaces it and queues DAY_NUMBER for every log. ${DAY_LINE}`
            : `Enter the day you choose to count from. Logs need this date before a day number can be filed. ${DAY_LINE}`
        }
      />
      <Flash saved={query.saved} />
      <CountFromForm countFrom={countFrom} />
    </div>
  );
}
