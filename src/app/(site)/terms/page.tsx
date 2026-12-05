import { PageIntro } from "@/components/bits";
import { BOUNDARY, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Terms"
        title="How to use this ledger"
        lede="Fourth Week is a filing tool for a date, a mood score, and sleep hours. You keep the meaning."
      />
      <p>
        Create an account with a password of 8 to 72 characters. You are responsible for the date you enter and the numbers you type. The day number is the whole-day difference the job files. It is not a promise about any person.
      </p>
      <p>
        Office staff may read ledgers when their role allows it. Staff cannot edit roles or delete users. Those server actions refuse a staff session even if a form is altered.
      </p>
      <p>
        Do not rely on this install for emergencies. If a note contains the held phrases, it is not stored and the screen shows three lines only. {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
