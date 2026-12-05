import Link from "next/link";
import { DayLine } from "@/components/disclaimer";

export function Logo() {
  return (
    <Link href="/" className="brand-lock">
      Fourth Week
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="intro">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Flash({
  saved,
  error,
  processed,
  completed,
  failed,
  sent,
  queued,
}: {
  saved?: string;
  error?: string;
  processed?: string;
  completed?: string;
  failed?: string;
  sent?: string;
  queued?: string;
}) {
  if (sent) return <p className="note-ok" role="status">Message stored on this install. Fourth Week does not send email.</p>;
  if (error === "confirm") return <p className="note-bad" role="alert">Tick the confirm box before removing a row.</p>;
  if (error === "self") return <p className="note-bad" role="alert">You cannot delete the account you are signed in with.</p>;
  if (error === "last-admin") return <p className="note-bad" role="alert">Keep at least one admin account.</p>;
  if (error === "description") return <p className="note-bad" role="alert">Write a longer role description.</p>;
  if (error === "email") return <p className="note-bad" role="alert">Enter a valid support email.</p>;
  if (error === "person") return <p className="note-bad" role="alert">Choose a person who still has an account.</p>;
  if (error === "fields") return <p className="note-bad" role="alert">Check the required fields.</p>;
  if (saved && processed) {
    return (
      <p className="note-ok" role="status">
        Processed {processed}. Completed {completed || "0"}. Failed {failed || "0"}.
      </p>
    );
  }
  if (saved && queued != null) {
    return (
      <p className="note-ok" role="status">
        Queued {queued} DAY_NUMBER jobs.
      </p>
    );
  }
  if (saved) return <p className="note-ok" role="status">Saved.</p>;
  return null;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="muted">{children}</p>;
}

export function DayBanner() {
  return (
    <>
      <hr className="navy-rule" />
      <DayLine />
    </>
  );
}
