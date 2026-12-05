import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deletePlan, savePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Plans" };

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageIntro kicker="Plans" title="List prices" lede="This install does not take payment. These rows are labels on the pricing page." />
      <Flash saved={query.saved} error={query.error} />
      {plans.map((plan) => (
        <form key={plan.id} action={savePlan} className="fields" style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={plan.id} />
          <label>
            Name
            <input name="name" defaultValue={plan.name} />
          </label>
          <label>
            Price
            <input name="price" defaultValue={plan.price} />
          </label>
          <label>
            Period
            <input name="period" defaultValue={plan.period} />
          </label>
          <label>
            Description
            <textarea name="description" defaultValue={plan.description} />
          </label>
          <label>
            Features, one per line
            <textarea name="features" defaultValue={plan.features} />
          </label>
          <label>
            Sort
            <input name="sortOrder" defaultValue={plan.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
            <span>Highlighted</span>
          </label>
          <button className="btn" type="submit">
            Save plan
          </button>
        </form>
      ))}
      {plans.map((plan) => (
        <form key={`del-${plan.id}`} action={deletePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            <span>Remove {plan.name}</span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete
          </button>
        </form>
      ))}
      <h2>New plan</h2>
      <form action={savePlan} className="fields">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Price
          <input name="price" required />
        </label>
        <label>
          Period
          <input name="period" />
        </label>
        <label>
          Description
          <textarea name="description" required />
        </label>
        <label>
          Features
          <textarea name="features" />
        </label>
        <label>
          Sort
          <input name="sortOrder" defaultValue="4" />
        </label>
        <button className="btn" type="submit">
          Add plan
        </button>
      </form>
    </div>
  );
}
