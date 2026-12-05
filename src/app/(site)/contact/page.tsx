import { Flash, PageIntro } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { BOUNDARY } from "@/lib/constants";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const query = await searchParams;
  const user = await getSessionUser();
  return (
    <div className="wrap">
      <PageIntro
        kicker="Contact"
        title="Leave a message on this install"
        lede="The form stores a message in the local database. Fourth Week does not send email."
      />
      <Flash sent={query.sent} />
      <ContactForm name={user?.name || ""} email={user?.email || ""} />
      <p className="muted" style={{ marginTop: "1rem" }}>
        Software contact: Imran Ahmed, me@imrandev.bd. {BOUNDARY}
      </p>
    </div>
  );
}
