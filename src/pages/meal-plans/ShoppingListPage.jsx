import { ShoppingBasket } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getShoppingList } from '../../services/mealPlanService.js';
import { formatAmount } from '../../utils/format.js';

export default function ShoppingListPage() {
  const [params] = useSearchParams();
  const ids = (params.get('plans') ?? '').split(',').filter(Boolean);
  const key = ids.join(',');
  const { data, error, loading, reload } = useAsync(() => (ids.length ? getShoppingList(ids) : Promise.resolve(null)), [key]);
  const [checked, setChecked] = useState(new Set()); // ticked items are only remembered on this screen

  function toggle(foodId) {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(foodId)) next.delete(foodId);
      else next.add(foodId);
      return next;
    });
  }

  async function copy() {
    const lines = data.items.map((i) => `- ${i.name}: ${formatAmount(i.quantity, i.unit)}`);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      toast.success('List copied');
    } catch {
      toast.error('Could not copy. Select the text and copy it instead.');
    }
  }

  const groups = data ? [...new Set(data.items.map((i) => i.category))].map((category) => ({ category, items: data.items.filter((i) => i.category === category) })) : [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/meal-plans" className="text-sm font-medium text-brand-700 underline underline-offset-2">Meal plans</Link>
      <div>
        <h1 className="text-2xl font-medium text-ink">Shopping list</h1>
        {data && <p className="mt-1 text-sm text-muted">From: {data.plans.map((p) => p.name).join(', ')}</p>}
      </div>

      {ids.length === 0 && (
        <Card><EmptyState icon={ShoppingBasket} title="No plans chosen" description="Tick one or more meal plans first.">
          <ButtonLink to="/meal-plans">Choose plans</ButtonLink>
        </EmptyState></Card>
      )}
      {ids.length > 0 && loading && !data && <div role="status" aria-label="Building your list"><Skeleton className="h-40 w-full" /></div>}
      {error && (
        <Card><EmptyState title={error.status === 404 || error.status === 422 ? 'We could not find those plans' : 'Could not build the list'} description={error.message}>
          {error.status !== 404 && error.status !== 422 && <Button onClick={reload}>Try again</Button>}
        </EmptyState></Card>
      )}

      {data && data.items.length === 0 && (
        <Card><EmptyState icon={ShoppingBasket} title="Nothing to buy yet" description="The chosen plans have no meals. Add recipes to a plan to build a list." /></Card>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted" aria-live="polite">{checked.size} of {data.items.length} ticked</p>
            <Button variant="secondary" size="sm" onClick={copy}>Copy list</Button>
          </div>
          {groups.map(({ category, items }) => (
            <Card as="section" key={category} aria-labelledby={`cat-${category}`}>
              <h2 id={`cat-${category}`} className="text-base font-semibold text-ink">{category}</h2>
              <ul className="mt-3 divide-y divide-line">
                {items.map((item) => (
                  <li key={item.foodId}>
                    <label className="flex cursor-pointer items-center gap-3 py-2.5 text-sm">
                      <input type="checkbox" checked={checked.has(item.foodId)} onChange={() => toggle(item.foodId)} className="h-4 w-4 rounded border-line accent-brand-700" />
                      <span className={`flex-1 ${checked.has(item.foodId) ? 'text-muted line-through' : 'text-ink'}`}>{item.name}</span>
                      <span className="font-medium text-ink">{formatAmount(item.quantity, item.unit)}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
          <p className="text-xs text-muted">Amounts are the ingredients in the recipes, scaled to the servings you planned. Check what you already have at home.</p>
        </>
      )}
    </div>
  );
}
