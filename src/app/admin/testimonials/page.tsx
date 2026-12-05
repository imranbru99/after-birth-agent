import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageIntro kicker="Quotes" title="Lines on the home page" />
      <Flash saved={query.saved} error={query.error} />
      {quotes.map((quote) => (
        <form key={quote.id} action={saveTestimonial} className="fields" style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={quote.id} />
          <label>
            Name
            <input name="name" defaultValue={quote.name} />
          </label>
          <label>
            Role
            <input name="role" defaultValue={quote.role} />
          </label>
          <label>
            Quote
            <textarea name="quote" defaultValue={quote.quote} />
          </label>
          <label>
            Sort
            <input name="sortOrder" defaultValue={quote.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={quote.published} />
            <span>Published</span>
          </label>
          <button className="btn" type="submit">
            Save quote
          </button>
        </form>
      ))}
      {quotes.map((quote) => (
        <form key={`del-${quote.id}`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={quote.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Remove {quote.name}</span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete
          </button>
        </form>
      ))}
      <h2>New quote</h2>
      <form action={saveTestimonial} className="fields">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" required />
        </label>
        <label>
          Quote
          <textarea name="quote" required />
        </label>
        <label>
          Sort
          <input name="sortOrder" defaultValue="10" />
        </label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked />
          <span>Published</span>
        </label>
        <button className="btn" type="submit">
          Add quote
        </button>
      </form>
    </div>
  );
}
