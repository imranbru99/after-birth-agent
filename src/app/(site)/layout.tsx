import { SiteFooter, SiteHeader } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([
    getSessionUser(),
    publicBrand().catch(() => ({ companyName: "Fourth Week", supportEmail: "hello@fourthweek.test", ledgerName: "Day ledger" })),
  ]);
  return (
    <>
      <SiteHeader user={user} />
      <main id="main">{children}</main>
      <SiteFooter supportEmail={brand.supportEmail} />
    </>
  );
}
