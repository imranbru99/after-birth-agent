import { PageIntro } from "@/components/bits";
import { BOUNDARY, CLINICIAN_LINE, CRISIS_PHRASES, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "FAQ" };

const items = [
  {
    q: "Who picks the count-from date?",
    a: "You do. The account stores one date. Fourth Week does not calculate a date from anything else.",
  },
  {
    q: "What does day 14 mean?",
    a: "It means the log date is 14 whole days after the count-from date. It is a count. It is not a verdict.",
  },
  {
    q: "When does the clinician line appear?",
    a: `DAY_NUMBER writes ${CLINICIAN_LINE} when the mood score is 0, 1, or 2. A score of 7 leaves the line absent. The sentence is filed text.`,
  },
  {
    q: "Can two logs share a day number?",
    a: "Yes. Logs on the same calendar day, with the same count-from date, file the same day number. Each log keeps its own mood, sleep hours, and clinician line.",
  },
  {
    q: "What if dayEnabled is off?",
    a: "The next DAY_NUMBER job skips. The day number and clinician line already stored stay as they were.",
  },
  {
    q: "Which notes are not stored?",
    a: `A log note that contains ${CRISIS_PHRASES.join(", ")} is not stored. The screen shows only: You matter. Contact local emergency services. US 988.`,
  },
  {
    q: "Does staff delete accounts?",
    a: "No. Staff server actions refuse role edits and user deletion. Those actions stay with an admin.",
  },
];

export default function FaqPage() {
  return (
    <div className="wrap prose">
      <PageIntro kicker="FAQ" title="Straight answers about the ledger" lede={DAY_LINE} />
      {items.map((item) => (
        <section key={item.q}>
          <h2>{item.q}</h2>
          <p>{item.a}</p>
        </section>
      ))}
      <p>{BOUNDARY}</p>
    </div>
  );
}
