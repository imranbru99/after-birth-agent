import { PageIntro } from "@/components/bits";
import { BOUNDARY, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Count-from date" };

export default function AnchorPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Count-from date"
        title="The one day the count starts"
        lede="Fourth Week does not invent this date. You type it. The ledger keeps one date per account."
      />
      <p>
        People use different days: a birth day, the day they came home, or another day they want written at the top of the ledger. The software treats every choice the same way. It does not label the date or tell you which day you should have picked.
      </p>
      <p>
        Whole days are counted in UTC calendar dates, so a count-from date fourteen days before the log files day 14 exactly. The count-from day itself would file 0. A log dated before the count-from date is refused, and a job that later finds that order leaves the previous filing unchanged.
      </p>
      <p>
        Replacing the date does not rewrite history by itself. It queues DAY_NUMBER. Until the queue runs, the old filed numbers stay on the logs, and the day page says the count-from date now yields a different number.
      </p>
      <p>
        {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
