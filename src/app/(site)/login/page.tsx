import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/forms";
import { safeNext } from "@/lib/validators";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const next = safeNext(query.next || "/dashboard");
  return (
    <div className="wrap">
      <PageIntro kicker="Sign in" title="Open your day ledger" lede="Use the email and password for this install." />
      <LoginForm next={next} />
      <p>
        New here? <Link href="/register">Open a ledger</Link>
      </p>
    </div>
  );
}
