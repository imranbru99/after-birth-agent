import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";
import { DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="wrap">
      <PageIntro
        kicker="Register"
        title="Open a household ledger"
        lede="You will set one count-from date, then log a mood score and sleep hours. The day number is filed after that."
      />
      <RegisterForm />
      <p className="muted">{DAY_LINE}</p>
      <p>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
