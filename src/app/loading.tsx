import { DAY_LINE } from "@/lib/constants";

export default function Loading() {
  return (
    <main id="main" className="wrap" style={{ padding: "2rem 0" }}>
      <hr className="navy-rule" />
      <p className="day-line">{DAY_LINE}</p>
      <p>Opening the ledger…</p>
    </main>
  );
}
