import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import Script from "next/script";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let company = "Fourth Week";
  const description =
    "Fourth Week keeps one count-from date, a mood score from 0 to 10, and sleep hours to one decimal. The DAY_NUMBER job files the whole days since that date. The day number is a count of whole days, not a health judgment.";
  try {
    const brand = await publicBrand();
    company = brand.companyName;
  } catch {
    company = "Fourth Week";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · A day-number ledger`, template: `%s · ${company}` },
    description,
    applicationName: company,
    openGraph: { type: "website", siteName: company, title: company, description },
    twitter: { card: "summary", title: company, description },
    keywords: ["day number", "count-from date", "mood score", "sleep hours", "Fourth Week"],
  };
}

const themeBoot = `(function(){try{var k="fourthweek-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t="light";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} data-theme="light" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
