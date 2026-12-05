import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { BOUNDARY, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Ledger" };

export default function LedgerPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Ledger"
        title="Rows you can read back"
        lede="The desk lists logs, filed day numbers, a month calendar, and a CSV of the same rows."
      />
      <p>
        A household account sees its own date, logs, and filings. Office roles that can read every ledger see the person on each row. Export follows the same split: your rows, or every ledger when the role has export permission.
      </p>
      <p>
        The calendar paints a navy day number on days that have been filed. A day with logs and no filing yet is marked as logged. Several logs on one date still share the day number when they share the count-from date.
      </p>
      <p>
        Notices stay inside the app. Fourth Week does not send email. A notice repeats the filed day number, the mood, the sleep hours, and the clinician line when that line was stored.
      </p>
      <p>
        <Link href="/mood">Mood and sleep</Link> and <Link href="/day-number">the day number</Link> describe the fields. {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
