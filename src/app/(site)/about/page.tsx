import { PageIntro } from "@/components/bits";
import { BOUNDARY, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="About"
        title="A day ledger for a date you choose"
        lede="Fourth Week is a local ledger for households who want the days since one date written down beside a mood score and sleep hours."
      />
      <p>
        The name points at a stretch of days people often want on paper: the days around the fourth set of seven after a date that matters to them. The software does not decide that you are in that stretch. It files a whole-day count. You read the number.
      </p>
      <p>
        You enter one date. That date stays on the account until you replace it. Each log after that stores the mood score you type, from 0 to 10, and sleep hours to one decimal. A note is optional and stays a note. Fourth Week does not turn a note into advice.
      </p>
      <p>
        The page is blush ground with the day number in navy. A control switches dark and light ground in the browser. The navy figure is the filed count, large enough to read across a room.
      </p>
      <p>
        {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
