import { PageIntro } from "@/components/bits";
import { can } from "@/lib/permissions";
import { BOUNDARY, DAY_LINE } from "@/lib/constants";
import { requireUser } from "@/server/session";

export const metadata = { title: "Export" };

export default async function ExportPage() {
  const user = await requireUser();
  const every = can(user, "export.log");
  return (
    <div>
      <PageIntro
        kicker="Export"
        title="CSV of the day ledger"
        lede={
          every
            ? `These downloads include every ledger on the install. ${DAY_LINE}`
            : `These downloads include your logs only. ${DAY_LINE}`
        }
      />
      <p>
        <a className="btn" href="/api/logs/export">
          Download logs
        </a>
      </p>
      <p>
        <a className="btn btn-ghost" href="/api/days/export">
          Download filed day numbers
        </a>
      </p>
      <p className="muted">
        Both files include a statement column. {BOUNDARY}
      </p>
    </div>
  );
}
