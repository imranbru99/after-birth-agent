import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro kicker="Media" title="Path register" lede="This is a list of paths already on the install. There is no upload." />
      <Flash saved={query.saved} error={query.error} />
      <div className="grid-2">
        {assets.map((asset) => (
          <article key={asset.id} className="card">
            <h2>{asset.name}</h2>
            <p>
              <a href={asset.path}>{asset.path}</a>
            </p>
            <p className="muted">{asset.note}</p>
            <form action={saveMedia} className="fields">
              <input type="hidden" name="id" value={asset.id} />
              <label>
                Name
                <input name="name" defaultValue={asset.name} />
              </label>
              <label>
                Path
                <input name="path" defaultValue={asset.path} />
              </label>
              <label>
                MIME
                <input name="mime" defaultValue={asset.mime} />
              </label>
              <label>
                Note
                <input name="note" defaultValue={asset.note} />
              </label>
              <button className="btn" type="submit">
                Save
              </button>
            </form>
            <form action={deleteMedia}>
              <input type="hidden" name="id" value={asset.id} />
              <label className="check">
                <input type="checkbox" name="confirm" />
                <span>Remove this row</span>
              </label>
              <button className="btn btn-ghost" type="submit">
                Delete
              </button>
            </form>
          </article>
        ))}
      </div>
      <h2>New path</h2>
      <form action={saveMedia} className="fields">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" placeholder="/media/example.svg" required />
        </label>
        <label>
          MIME
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <input name="note" />
        </label>
        <button className="btn" type="submit">
          Add path
        </button>
      </form>
    </div>
  );
}
