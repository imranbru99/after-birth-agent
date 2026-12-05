import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { DAY_LINE } from "@/lib/constants";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = new Map(rows.map((row) => [row.key, row.value]));
  return (
    <div>
      <PageIntro
        kicker="Settings"
        title="Install name and dayEnabled"
        lede={`When dayEnabled is off, DAY_NUMBER skips and leaves filed day numbers unchanged. ${DAY_LINE}`}
      />
      <Flash saved={query.saved} error={query.error} />
      <form action={saveSettings} className="fields">
        <label>
          Company name
          <input name="companyName" defaultValue={map.get("companyName") || "Fourth Week"} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={map.get("supportEmail") || "hello@fourthweek.test"} />
        </label>
        <label>
          Ledger name
          <input name="ledgerName" defaultValue={map.get("ledgerName") || "Day ledger"} />
        </label>
        <label className="check">
          <input type="checkbox" name="dayEnabled" defaultChecked={(map.get("dayEnabled") || "true") === "true"} />
          <span>dayEnabled files day numbers</span>
        </label>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}
