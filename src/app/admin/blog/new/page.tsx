import { PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New journal note" };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <div>
      <PageIntro kicker="Journal" title="Write a note" />
      <PostForm authorName={actor.name} published />
    </div>
  );
}
