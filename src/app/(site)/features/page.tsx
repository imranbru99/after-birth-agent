import { PageIntro } from "@/components/bits";
import { BOUNDARY, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Features" };

export default function FeaturesPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Features"
        title="What this install actually keeps"
        lede="A count-from date, logs, a day-number job, a CSV, and an office for the people who run the install."
      />
      <h2>The household desk</h2>
      <p>
        Set the one date. Add a log with a mood score and sleep hours. Read the filed day number, the calendar, and notices when a filing changes. Download your own rows as CSV. The guide on the desk restates the filing rule in plain language.
      </p>
      <h2>DAY_NUMBER</h2>
      <p>
        Saving a log queues a job. When the queue runs, and dayEnabled is on, the job writes the whole days between the count-from date and the log date. If the mood score is 0, 1, or 2, it also writes Contact your clinician. Other scores leave that line absent.
      </p>
      <h2>The office</h2>
      <p>
        Admins manage accounts, roles, the journal, quotes, plans, and the dayEnabled flag. Staff can work the ledgers and run the queue. Staff server actions refuse role edits and user deletion.
      </p>
      <p>
        There is no Redis, no email sender, no checkout, no file upload, and no live model. The queue is a table in SQLite. {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
