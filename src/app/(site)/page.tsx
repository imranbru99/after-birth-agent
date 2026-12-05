import Link from "next/link";
import { BOUNDARY, CLINICIAN_LINE, DAY_LINE } from "@/lib/constants";
import { prisma } from "@/lib/db";

export default async function HomePage() {
  const [posts, quotes] = await Promise.all([
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Fourth Week",
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web",
    description: `${DAY_LINE} ${BOUNDARY}`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div>
          <p className="kicker">Blush ground, navy day number</p>
          <h1>Count the whole days from one date you choose.</h1>
          <p className="lede">
            Fourth Week stores a single count-from date, a mood score from 0 to 10, and sleep hours to one decimal. The DAY_NUMBER job files how many whole days have passed. {DAY_LINE}
          </p>
          <p>
            <Link className="btn" href="/register">
              Open a ledger
            </Link>
          </p>
        </div>
        <div className="hero-plate" aria-label="Sample day number 14">
          <p className="kicker">Filed day number</p>
          <p className="day-figure">14</p>
          <p>Mood 2 and 4.5 hours of sleep. {CLINICIAN_LINE}</p>
          <p className="muted">Mood 7 and 7.0 hours of sleep on the same day number. Clinician line absent.</p>
        </div>
      </section>
      <div className="grid-3" style={{ marginTop: "1.2rem" }}>
        <article className="card">
          <h2>One date</h2>
          <p>The account keeps a single day to count from. Replacing it queues DAY_NUMBER again for every log.</p>
          <Link href="/anchor">How the date works</Link>
        </article>
        <article className="card">
          <h2>Mood and sleep</h2>
          <p>Each log is a score you type and sleep hours with one decimal place. Fourth Week does not interpret the score.</p>
          <Link href="/mood">What a log stores</Link>
        </article>
        <article className="card">
          <h2>Day number</h2>
          <p>DAY_NUMBER writes the whole days since the count-from date. Scores 0, 1, and 2 also file a clinician line.</p>
          <Link href="/day-number">How filing works</Link>
        </article>
      </div>
      <h2>From the journal</h2>
      <div className="grid-3">
        {posts.map((post) => (
          <article key={post.id} className="card">
            <h3>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h3>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </div>
      <h2>On this install</h2>
      <div className="grid-3">
        {quotes.map((quote) => (
          <blockquote key={quote.id} className="quote">
            <p>{quote.quote}</p>
            <p className="muted">
              {quote.name}, {quote.role}
            </p>
          </blockquote>
        ))}
      </div>
      <p className="muted" style={{ marginTop: "1.4rem" }}>
        {BOUNDARY}
      </p>
    </div>
  );
}
