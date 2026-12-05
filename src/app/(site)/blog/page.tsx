import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="wrap">
      <PageIntro
        kicker="Journal"
        title="Notes on the day ledger"
        lede="These notes explain how Fourth Week files a day number. They do not interpret a mood score."
      />
      <div className="stack">
        {posts.map((post) => (
          <article key={post.id} className="card">
            <p className="kicker">{formatDay(post.publishedAt)}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
            <p className="muted">{post.authorName}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
