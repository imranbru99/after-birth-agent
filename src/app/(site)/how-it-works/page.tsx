import { PageIntro } from "@/components/bits";
import { BOUNDARY, CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="How it works"
        title="Date, log, then the job"
        lede="Three steps. The day number is computed only when DAY_NUMBER runs."
      />
      <h2>1. Enter one date</h2>
      <p>
        Open Count-from date and pick the day you want to count from. The account holds that single date. A later save replaces it and queues a new filing for each existing log.
      </p>
      <h2>2. Write a log</h2>
      <p>
        Choose the calendar day, type a mood score from 0 to 10, and type sleep hours such as 4.5 or 7.0. A short note can sit on the row. The log is stored before the day number exists.
      </p>
      <h2>3. Let DAY_NUMBER file</h2>
      <p>
        The job subtracts the count-from date from the log date and keeps the whole days. Fourteen days before the log files 14. A mood of 2 on that day also files the sentence {CLINICIAN_LINE} A mood of 7 on the same day number does not.
      </p>
      <p>
        If dayEnabled is off, the job finishes without changing the filed number or the clinician line. {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
