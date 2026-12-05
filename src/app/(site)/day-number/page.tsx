import { PageIntro } from "@/components/bits";
import { BOUNDARY, CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Day number" };

export default function DayNumberPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Day number"
        title="Whole days, filed in navy"
        lede="DAY_NUMBER writes one integer: the whole days from the count-from date to the log date."
      />
      <p>
        The arithmetic is ordinary subtraction of calendar dates. If the count-from date is 14 days before the log, the filed number is 14. The figure on the desk is navy on the blush ground so the count is the first thing you see.
      </p>
      <p>
        The job also copies a clinician line onto the same row when the mood score is 0, 1, or 2. The line is exactly {CLINICIAN_LINE} A score of 7 on that same day number stores an empty clinician line. The day list shows Absent for that row.
      </p>
      <p>
        Filing waits for the queue. A saved log can say Not filed until someone runs due jobs from the office button or with npm run jobs. Turning dayEnabled off makes the next job skip. The number already filed stays where it is.
      </p>
      <p>
        Days 22 through 28 are seven integers in a row. Some households look for them because the product is called Fourth Week. The ledger does not mark those days, and it does not tell you that a number means you have reached them. {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
