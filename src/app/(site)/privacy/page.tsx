import { PageIntro } from "@/components/bits";
import { BOUNDARY, DAY_LINE } from "@/lib/constants";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Privacy"
        title="What stays on this install"
        lede="Fourth Week keeps accounts, logs, and filings in a SQLite file on the machine that runs it."
      />
      <p>
        A session is an HS256 JSON Web Token in an httpOnly cookie. The password is stored as a bcrypt hash. The desk and the office are closed to signed-out visitors by middleware.
      </p>
      <p>
        A household account reads its own ledger. Roles with read-all permission can open every ledger. CSV downloads follow that same rule. Contact messages are visible to roles that can read them.
      </p>
      <p>
        There is no email delivery, no payment provider, no file upload, and no model call. A note that matches the held phrases is not written to the database at all. {DAY_LINE} {BOUNDARY}
      </p>
    </div>
  );
}
