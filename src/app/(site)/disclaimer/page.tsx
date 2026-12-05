import { PageIntro } from "@/components/bits";
import { BOUNDARY, CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Disclaimer"
        title="A count is not a judgment"
        lede={DAY_LINE}
      />
      <p>
        Fourth Week files whole days and, for mood scores 0, 1, and 2, the sentence {CLINICIAN_LINE} That sentence is a stored line. The product does not explain a score, compare sleep hours, or tell you what to do next.
      </p>
      <p>{BOUNDARY}</p>
      <p>
        The journal, the FAQ, and the desk guide describe how the software files rows. They describe storage. They do not add instructions on top of the filed line.
      </p>
    </div>
  );
}
