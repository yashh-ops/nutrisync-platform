import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { createPlan, listPlans } from '../../services/mealPlanService.js';
import { formatDayLabel, isDateKey, localDateKey } from '../../utils/dates.js';

const MAX_SELECTED = 10;

export default function MealPlansPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAsync(() => listPlans({ page, limit: 10 }), [page]);

  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState(localDateKey());
  const [problem, setProblem] = useState({});
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState(new Set());

  async function create(event) {
    event.preventDefault();
    const issues = {};
    if (name.trim().length < 2) issues.name = 'Enter a name (at least 2 characters).';
    if (!isDateKey(startDate)) issues.startDate = 'Choose a start date.';
    setProblem(issues);
    if (Object.keys(issues).length > 0) return;
    setCreating(true);
    try {
      const plan = await createPlan({ name: name.trim(), startDate });
      navigate(`/meal-plans/${plan.id}`);
    } catch (err) {
      setProblem({ form: err.message });
      setCreating(false);
    }
  }

  function toggle(id) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else if (next.size < MAX_SELECTED) next.add(id);
      return next;
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader tone="band" eyebrow="Meal plans" title="Plan the week" description="Plan a week of meals from published recipes, then turn plans into a shopping list.">
        <ButtonLink to="/meal-plans/templates" variant="secondary" size="sm">Start from a ready-made plan</ButtonLink>
      </PageHeader>

      <Card as="section" aria-labelledby="new-plan-title">
        <h2 id="new-plan-title" className="text-xl font-medium text-ink">New plan</h2>
        <form onSubmit={create} noValidate className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-start">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} error={problem.name} placeholder="Week of 9 March" />
          <Input label="Starts on" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} error={problem.startDate} hint="Covers seven days." />
          <Button type="submit" className="sm:mt-7" loading={creating}>Create plan</Button>
        </form>
        {problem.form && <p role="alert" className="mt-3 text-sm text-danger">{problem.form}</p>}
      </Card>

      <section aria-labelledby="your-plans-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="your-plans-title" className="text-xl font-medium text-ink">Your plans</h2>
          {selected.size > 0 && (
            <ButtonLink to={`/shopping-list?plans=${[...selected].join(',')}`} size="sm">
              Shopping list for {selected.size} {selected.size === 1 ? 'plan' : 'plans'}
            </ButtonLink>
          )}
        </div>

        {loading && !data && <div className="mt-3 space-y-3" role="status" aria-label="Loading plans"><Skeleton className="h-20 w-full" /><Skeleton className="h-20 w-full" /></div>}
        {error && <Card className="mt-3"><EmptyState title="Could not load your plans" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
        {data && data.items.length === 0 && (
          <Card className="mt-3"><EmptyState icon={CalendarDays} title="No plans yet" description="Create your first plan above." /></Card>
        )}
        {data && data.items.length > 0 && (
          <>
            <p className="mt-1 text-xs text-muted">Tick plans to build one combined shopping list (up to {MAX_SELECTED}).</p>
            <ul className="mt-3 space-y-3">
              {data.items.map((plan) => (
                <Card as="li" key={plan.id} className="flex items-center gap-4 list-none">
                  <input
                    type="checkbox" checked={selected.has(plan.id)} onChange={() => toggle(plan.id)}
                    aria-label={`Include ${plan.name} in the shopping list`} className="h-4 w-4 rounded border-line accent-brand-700"
                  />
                  <Link to={`/meal-plans/${plan.id}`} className="min-w-0 flex-1 rounded-lg hover:underline">
                    <p className="truncate font-medium text-ink">{plan.name}</p>
                    <p className="text-xs text-muted">{formatDayLabel(plan.startDate)} to {formatDayLabel(plan.endDate)} · {plan.itemCount} {plan.itemCount === 1 ? 'meal' : 'meals'}</p>
                  </Link>
                </Card>
              ))}
            </ul>
            <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />
          </>
        )}
      </section>
    </div>
  );
}
