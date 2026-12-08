import { SearchX } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { DIFFICULTY_LABELS, GOAL_LABELS, toOptions } from '../../constants/workoutOptions.js';
import { UI_IMAGES, workoutGoalImage } from '../../constants/uiImages.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useStartWorkout } from '../../hooks/useStartWorkout.js';
import { getWorkoutPlan, listWorkoutPlans } from '../../services/workoutService.js';
import WorkoutTabs from './WorkoutTabs.jsx';

// Signed in: "Start day 1" opens the workout logger straight away. The plan page lists every day if you want another.
function PlanCard({ plan, signedIn }) {
  const { start, starting } = useStartWorkout();
  async function startFirstDay() {
    try {
      const full = await getWorkoutPlan(plan.id);
      if (full.days[0]) await start({ type: 'plan', planId: plan.id, dayId: full.days[0].id });
    } catch (error) {
      toast.error(error.message);
    }
  }
  return (
    <Card as="li" className="animate-rise list-none overflow-hidden p-0">
      <Link to={`/workouts/${plan.id}`} className="group block transition-colors hover:bg-brand-50">
        <Thumb src={plan.image} kind="workout-plans" slug={plan.slug} fallback={workoutGoalImage(plan.goal)} />
        <div className="p-3 sm:p-4">
        <p className="text-xs text-muted">{DIFFICULTY_LABELS[plan.difficulty]} · {GOAL_LABELS[plan.goal]}</p>
        <h2 className="mt-1 font-display text-xl font-normal leading-snug text-ink">{plan.name}</h2>
        {plan.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{plan.description}</p>}
        <p className="mt-3 text-xs text-muted">{plan.weeks} {plan.weeks === 1 ? 'week' : 'weeks'} · {plan.daysPerWeek} {plan.daysPerWeek === 1 ? 'day' : 'days'} a week · {plan.exerciseCount} exercises</p>
      </div>
      </Link>
      {signedIn && (
        <div className="border-t border-line px-3 pb-3 pt-3 sm:px-4">
          <Button size="sm" className="w-full" onClick={startFirstDay} loading={starting}>Start day 1</Button>
        </div>
      )}
    </Card>
  );
}

export default function WorkoutPlansPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const difficulty = params.get('difficulty') ?? '';
  const goal = params.get('goal') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  function setParam(key, value) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    });
  }

  const { data, error, loading, reload } = useAsync(
    () => listWorkoutPlans({ difficulty: difficulty || undefined, goal: goal || undefined, page, limit: 12 }),
    [difficulty, goal, page]
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader tone="inverse" image={UI_IMAGES.stretch} imagePosition="50% 4%" eyebrow="Workout plans" title="Move your body, feel the difference." description="Ready-made plans you can follow, or build your own from the exercise library." />
      <WorkoutTabs />

      <div className="grid items-end gap-3 sm:grid-cols-[1fr_14rem]">
        <div role="group" aria-label="Level" className="flex flex-wrap gap-2">
          {[{ value: '', label: 'All levels' }, ...Object.entries(DIFFICULTY_LABELS).map(([value, label]) => ({ value, label }))].map(({ value, label }) => {
            const active = difficulty === value;
            return (
              <button key={value || 'all'} type="button" aria-pressed={active} onClick={() => setParam('difficulty', value)}
                className={`min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors ${active ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-card text-ink hover:bg-brand-50'}`}>{label}</button>
            );
          })}
        </div>
        <Select label="Goal" value={goal} onChange={(e) => setParam('goal', e.target.value)} options={toOptions(GOAL_LABELS, 'Any goal')} />
      </div>

      <section aria-label="Results" aria-live="polite">
        {loading && !data && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading plans">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-56" />)}</div>}
        {error && <Card><EmptyState title="Could not load workout plans" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
        {data && data.items.length === 0 && (
          <Card><EmptyState icon={SearchX} title="No plans found" description={difficulty || goal ? 'Try different filters.' : 'There are no published workout plans yet.'}>
            {(difficulty || goal) && <Button onClick={() => setParams({}, { replace: true })}>Clear filters</Button>}
          </EmptyState></Card>
        )}
        {data && data.items.length > 0 && (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.items.map((p) => <PlanCard key={p.id} plan={p} signedIn={Boolean(user)} />)}</ul>
            <Pagination page={page} totalPages={data.pagination.totalPages} onChange={(p) => setParam('page', p > 1 ? String(p) : '')} />
          </>
        )}
      </section>
    </div>
  );
}
