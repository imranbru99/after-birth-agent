import { Flash, PageIntro } from "@/components/bits";
import { PasswordForm } from "@/components/forms";
import { DAY_LINE } from "@/lib/constants";
import { dayEnabled, publicBrand } from "@/lib/settings";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  const [enabled, brand] = await Promise.all([dayEnabled(), publicBrand()]);
  return (
    <div>
      <PageIntro
        kicker="Settings"
        title="Password and filing flag"
        lede={`${brand.ledgerName} for ${brand.companyName}. dayEnabled is ${enabled ? "on" : "off"}. Household accounts can read the flag here and cannot change it. ${DAY_LINE}`}
      />
      <Flash saved={query.saved} />
      <PasswordForm />
    </div>
  );
}
