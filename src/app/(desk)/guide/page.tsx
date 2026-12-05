import { PageIntro } from "@/components/bits";
import { BOUNDARY, CLINICIAN_LINE, CRISIS_PHRASES, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <div className="prose">
      <PageIntro
        kicker="Guide"
        title="How to read your own ledger"
        lede="Set one date. Log a mood score and sleep hours. Run DAY_NUMBER, or wait for someone in the office to run it."
      />
      <h2>The date</h2>
      <p>
        Count-from date holds a single day. Day 0 would be that day itself. A log fourteen days later files 14. The sample account is built that way: the count-from date is fourteen days before the seed run, and both logs file 14.
      </p>
      <h2>The two sample logs</h2>
      <p>
        One log is mood 2 and 4.5 hours of sleep. Because the score is 2, the filing includes {CLINICIAN_LINE} The other log is mood 7 and 7.0 hours of sleep on the same day number. The clinician line on that row is absent.
      </p>
      <h2>Notes</h2>
      <p>
        Ordinary notes are stored with the log. A note that contains {CRISIS_PHRASES.join(", ")} is not stored. The screen then shows only these lines: You matter. Contact local emergency services. US 988.
      </p>
      <h2>The flag</h2>
      <p>
        dayEnabled lives in office settings. Off means the next DAY_NUMBER job skips and leaves the filed number and clinician line unchanged. On means the job writes them from the log and the count-from date.
      </p>
      <p>
        {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
