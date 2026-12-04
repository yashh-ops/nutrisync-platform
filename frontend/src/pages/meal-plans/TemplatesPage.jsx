import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { DIET_LABELS } from '../../constants/foodOptions.js';
import { useAsync } from '../../hooks/useAsync.js';
import { listTemplates } from '../../services/mealPlanService.js';

export default function TemplatesPage() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAsync(() => listTemplates({ page, limit: 10 }), [page]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link to="/meal-plans" className="text-sm text-brand-700 underline underline-offset-2">Meal plans</Link>
        <h1 className="mt-2 text-2xl font-medium text-ink">Ready-made plans</h1>
        <p className="mt-1 text-sm text-muted">Official one-week plans. Copy one to your own plans, then change anything you like. Your copy is separate from the original.</p>
      </div>

      {loading && !data && <div className="space-y-3" role="status" aria-label="Loading plans"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></div>}
      {error && <Card><EmptyState title="Could not load the plans" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
      {data && data.items.length === 0 && <Card><EmptyState icon={CalendarDays} title="No ready-made plans yet" description="Check back later, or create your own plan." /></Card>}
      {data && data.items.length > 0 && (
        <>
          <ul className="space-y-3">
            {data.items.map((t) => (
              <Card as="li" key={t.id} className="list-none overflow-hidden p-0">
                <Link to={`/meal-plans/templates/${t.id}`} className="group block transition-colors hover:bg-brand-50 sm:flex">
                  <Thumb src={t.image} kind="meal-plan-templates" slug={t.slug} ratio="aspect-[4/3] sm:aspect-auto" className="sm:w-48 sm:shrink-0" />
                  <div className="p-4">
                  <h2 className="text-xl font-medium text-ink">{t.name}</h2>
                  {t.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{t.description}</p>}
                  <p className="mt-2 text-xs text-muted">
                    {t.itemCount} meals{t.averageDailyCalories ? ` · about ${t.averageDailyCalories} kcal per planned day` : ''}
                    {t.dietTags.length > 0 ? ` · ${t.dietTags.map((d) => DIET_LABELS[d] ?? d).join(', ')}` : ''}
                  </p>
                </div>
                </Link>
              </Card>
            ))}
          </ul>
          <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
