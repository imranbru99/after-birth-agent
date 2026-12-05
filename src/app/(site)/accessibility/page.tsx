import { PageIntro } from "@/components/bits";
import { DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Accessibility" };

export default function AccessPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Access"
        title="Blush ground, navy figures, a clear toggle"
        lede="The day number is navy so it stays distinct from the surrounding text. Dark ground keeps a pale navy for the same figures."
      />
      <p>
        A skip link is the first control on each page. Form fields have visible labels. Focus uses a navy outline. The theme control is a button, not a hidden switch, and the choice is kept in this browser.
      </p>
      <p>
        Tables scroll sideways on a narrow screen instead of squeezing the day number out of view. Motion is limited when the browser asks for reduced motion. {DAY_LINE}
      </p>
    </div>
  );
}
