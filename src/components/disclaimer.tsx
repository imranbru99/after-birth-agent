import { BOUNDARY, DAY_LINE } from "@/lib/constants";

export function DayLine() {
  return (
    <p className="day-line" role="note">
      {DAY_LINE}
    </p>
  );
}

export function Disclaimer() {
  return (
    <p className="muted" style={{ marginTop: "1rem" }}>
      {DAY_LINE} {BOUNDARY}
    </p>
  );
}
