import Link from "next/link";
import { DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="wrap" style={{ padding: "3rem 0" }}>
      <hr className="navy-rule" />
      <p className="day-line">{DAY_LINE}</p>
      <h1>That page is not on this install</h1>
      <p>The address does not match a Fourth Week screen. A missing page is not a statement about a day number.</p>
      <Link className="btn" href="/">
        Home
      </Link>
    </main>
  );
}
