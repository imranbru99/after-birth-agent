import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { DAY_LINE } from "@/lib/constants";

export const metadata = { title: "When a page fails" };

export default function ServerErrorPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="If a page fails"
        title="A failed page did not judge a day number"
        lede="When the desk says the page did not open, use Try again. Saved rows stay in the ledger. Unsaved form fields do not."
      />
      <p>
        There is no separate address that interprets a mood score. Come back home or sign in and open the ledger again. {DAY_LINE}
      </p>
      <p>
        <Link className="btn" href="/">
          Home
        </Link>
      </p>
    </div>
  );
}
