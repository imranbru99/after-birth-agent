import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { BOUNDARY } from "@/lib/constants";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap">
      <PageIntro
        kicker="Pricing"
        title="List prices, no checkout"
        lede="This install does not take payment. The figures below are labels for the household desk, the staff desk, and the office."
      />
      <div className="plans">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? "plan highlight" : "plan"}>
            <h2>{plan.name}</h2>
            <p className="day-num">
              {plan.price} <span className="muted">{plan.period}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").filter(Boolean).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="muted">{BOUNDARY}</p>
    </div>
  );
}
