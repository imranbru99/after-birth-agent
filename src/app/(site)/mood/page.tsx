import { PageIntro } from "@/components/bits";
import { BOUNDARY, CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Mood and sleep" };

export default function MoodPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Mood and sleep"
        title="A score and hours, stored as typed"
        lede="A log is a mood score from 0 to 10 and sleep hours with at most one decimal place."
      />
      <p>
        The score is a number you choose. Fourth Week does not name it, rank it, or compare it with anyone else. The only filing rule tied to the score is this: 0, 1, and 2 also store the sentence {CLINICIAN_LINE} Scores from 3 to 10 leave that line absent. The sentence is stored text. It is not an explanation of the score.
      </p>
      <p>
        Sleep hours accept 0.0 through 24.0. A whole number such as 7 is kept as 7.0. Two decimal places are refused because the ledger promises one decimal. The upper bound is a form limit, not a target.
      </p>
      <p>
        Two logs can share a calendar day. They share a day number when they share a count-from date, and each keeps its own mood, sleep, note, and clinician line. The sample ledger does this on day 14: 4.5 hours with mood 2, and 7.0 hours with mood 7.
      </p>
      <p>
        {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
