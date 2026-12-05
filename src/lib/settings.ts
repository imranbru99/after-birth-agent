import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function dayEnabled() {
  return (await getSetting("dayEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, ledgerName] = await Promise.all([
    getSetting("companyName", "Fourth Week"),
    getSetting("supportEmail", "hello@fourthweek.test"),
    getSetting("ledgerName", "Day ledger"),
  ]);
  return { companyName, supportEmail, ledgerName };
}
