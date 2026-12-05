"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f6e3e6", color: "#241c28", padding: "2rem" }}>
        <div style={{ height: 3, background: "#1b2d57", marginBottom: 16 }} />
        <p>The day number is a count of whole days, not a health judgment.</p>
        <h1>Fourth Week needs a moment</h1>
        <p>The page failed before it could render. Nothing on this screen judges a mood score.</p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
