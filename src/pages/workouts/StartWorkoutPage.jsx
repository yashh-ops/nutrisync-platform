import { ChevronRight, Dumbbell, Play, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { DIFFICULTY_LABELS, GOAL_LABELS } from '../../constants/workoutOptions.js';
import { useAsync } from '../../hooks/useAsync.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { useStartWorkout } from '../../hooks/useStartWorkout.js';
import { listWorkoutPlans } from '../../services/workoutService.js';
import { listMyWorkouts, listSessions } from '../../services/workoutLogService.js';

// The page for starting a workout, separate from adding food. Four ways in, fastest first:
// resume the one in progress, start a workout you saved, start an empty one, or pick a plan.
export default function StartWorkoutPage() {
  usePageMeta({ title: 'Start a workout' });
  const { start, starting } = useStartWorkout();
  const { data, error, loading, reload } = useAsync(async () => {
    const [open, saved, plans] = await Promise.all([
      listSessions({ status: 'in_progress', limit: 1 }),
      listMyWorkouts({ page: 1, limit: 6 }),
      listWorkoutPlans({ page: 1, limit: 4 }),
    ]);
    return { open: open.items[0], saved: saved.items, plans: plans.items };
  }, []);

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-5 animate-rise">
        <p className="text-sm font-medium text-muted">Workouts</p>
        <h1 className="mt-1 font-display text-4xl font-normal leading-[1.08] text-ink sm:text-5xl">Start a workout</h1>
        <p className="mt-2 text-base text-muted">Pick how you want to begin. You can add exercises and log sets once it is running.</p>
      </header>

      {loading && !data && <div role="status" aria-label="Loading" className="grid grid-cols-1 gap-4 md:grid-cols-2"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>}
      {error && <Card><p className="text-sm text-danger">Could not load your workouts. <Button variant="ghost" size="sm" onClick={reload}>Try again</Button></p></Card>}

      {data && (
        <div className="space-y-6">
          {data.open ? (
            <Card className="flex flex-wrap items-center justify-between gap-4 border-brand-200 bg-brand-50">
              <div>
                <p className="text-sm text-brand-800">Workout in progress</p>
                <p className="font-display text-2xl font-normal text-ink">{data.open.name}</p>
              </div>
              <ButtonLink to={`/log/${data.open.id}`} size="lg"><Play className="h-4 w-4" aria-hidden="true" />Resume</ButtonLink>
            </Card>
          ) : (
            <button type="button" onClick={() => start({ type: 'freeform' })} disabled={starting}
              className="flex w-full items-center gap-4 rounded-2xl bg-brand-900 p-5 text-left text-cream shadow-soft transition-[transform,background-color] hover:bg-brand-800 active:scale-[0.99] disabled:opacity-70">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cream text-brand-900"><Play className="h-6 w-6" aria-hidden="true" /></span>
              <span className="flex-1">
                <span className="block font-display text-2xl font-normal">{starting ? 'Starting…' : 'Start an empty workout'}</span>
                <span className="block text-sm text-cream/80">Add exercises as you go. Fastest way to begin.</span>
              </span>
              <ChevronRight className="h-5 w-5 text-cream/70" aria-hidden="true" />
            </button>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section aria-labelledby="saved-title">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="saved-title" className="font-display text-2xl font-normal text-ink">Your saved workouts</h2>
                <Link to="/my-workouts/new" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 underline underline-offset-2"><Plus className="h-4 w-4" aria-hidden="true" />New</Link>
              </div>
              {data.saved.length === 0 ? (
                <Card className="mt-3"><p className="text-sm text-muted">Nothing saved yet. Build a workout once, or save a day from a plan, and start it in one tap here.</p></Card>
              ) : (
                <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card shadow-soft">
                  {data.saved.map((w) => (
                    <li key={w.id} className="flex items-center gap-3 px-4 py-3">
                      <Link to={`/my-workouts/${w.id}`} className="min-w-0 flex-1"><span className="block truncate text-base font-medium text-ink">{w.name}</span><span className="block text-sm text-muted">{w.exerciseCount ?? 0} {w.exerciseCount === 1 ? "exercise" : "exercises"}</span></Link>
                      <Button size="sm" onClick={() => start({ type: 'custom', workoutId: w.id })} loading={starting} disabled={Boolean(data.open)}>Start</Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="plans-title">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="plans-title" className="font-display text-2xl font-normal text-ink">Follow a plan</h2>
                <Link to="/workouts" className="text-sm font-medium text-brand-700 underline underline-offset-2">All plans</Link>
              </div>
              <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card shadow-soft">
                {data.plans.map((plan) => (
                  <li key={plan.id}>
                    <Link to={`/workouts/${plan.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-brand-50">
                      <Thumb src={plan.image} kind="workout-plans" slug={plan.slug} width={140} ratio="" className="h-12 w-12 shrink-0 rounded-lg" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-medium text-ink">{plan.name}</span>
                        <span className="block truncate text-sm text-muted">{DIFFICULTY_LABELS[plan.difficulty]} · {GOAL_LABELS[plan.goal]} · {plan.daysPerWeek} days a week</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
                {data.plans.length === 0 && <li className="px-4 py-3 text-sm text-muted">No plans are published yet.</li>}
              </ul>
            </section>
          </div>

          <p className="text-sm text-muted"><Dumbbell className="mr-1 inline h-4 w-4" aria-hidden="true" />Not sure what to do? <Link to="/exercises" className="font-medium text-brand-700 underline underline-offset-2">Browse the exercise library</Link> or <Link to="/workout-history" className="font-medium text-brand-700 underline underline-offset-2">see your workout history</Link>.</p>
        </div>
      )}
    </div>
  );
}
