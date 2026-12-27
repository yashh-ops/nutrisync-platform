import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import WorkoutVideo from '../../components/workouts/WorkoutVideo.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { DIFFICULTY_LABELS, GOAL_LABELS, MUSCLE_LABELS, SAFETY_NOTE } from '../../constants/workoutOptions.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useStartWorkout } from '../../hooks/useStartWorkout.js';
import { saveDayAsWorkout } from '../../services/workoutLogService.js';
import { getWorkoutPlan } from '../../services/workoutService.js';

export default function WorkoutPlanDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { start, starting } = useStartWorkout();
  const [savingDay, setSavingDay] = useState('');
  const [savedDays, setSavedDays] = useState(() => new Set());

  async function saveDay(planId, dayId) {
    setSavingDay(dayId);
    try {
      await saveDayAsWorkout(planId, dayId);
      setSavedDays((current) => new Set(current).add(dayId));
      toast.success('Saved to your workouts');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingDay('');
    }
  }

  const { data: plan, error, loading, reload } = useAsync(() => getWorkoutPlan(id), [id]);
  const notFound = error && (error.status === 404 || error.status === 422);

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/workouts" className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to workout plans</Link>

      {loading && !plan && <div className="mt-6 space-y-4" role="status" aria-label="Loading plan"><Skeleton className="h-8 w-60" /><Skeleton className="h-48 w-full" /></div>}
      {error && (
        <Card className="mt-6"><EmptyState title={notFound ? 'Workout plan not found' : 'Could not load this plan'} description={notFound ? 'It may have been removed.' : error.message}>
          {!notFound && <Button onClick={reload}>Try again</Button>}
        </EmptyState></Card>
      )}

      {plan && (
        <div className="mt-4 space-y-6">
          <div>
            {plan.videoId
              ? <WorkoutVideo videoId={plan.videoId} title={plan.name} image={plan.image} kind="workout-plans" slug={plan.slug} />
              : <Thumb src={plan.image} kind="workout-plans" slug={plan.slug} width={1200} ratio="aspect-[16/9]" eager className="mb-5 max-h-80 w-full rounded-xl" />}
            <p className="text-xs text-muted">{DIFFICULTY_LABELS[plan.difficulty]} · {GOAL_LABELS[plan.goal]}</p>
            <h1 className="mt-1 text-2xl font-medium text-ink">{plan.name}</h1>
            {plan.description && <p className="mt-3 text-sm text-ink">{plan.description}</p>}
            <p className="mt-3 text-sm text-muted">{plan.weeks} {plan.weeks === 1 ? 'week' : 'weeks'} · {plan.daysPerWeek} {plan.daysPerWeek === 1 ? 'day' : 'days'} a week. Repeat the days in order each week.</p>
          </div>

          {plan.isSample && <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">This is a sample plan written for testing. It has not been reviewed by a coach.</p>}

          {plan.days.map((day) => (
            <Card as="section" key={day.id} aria-labelledby={`day-${day.id}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id={`day-${day.id}`} className="text-base font-semibold text-ink">{day.name}</h2>
                {user && (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => start({ type: 'plan', planId: plan.id, dayId: day.id })} loading={starting}>Start this day</Button>
                    <Button size="sm" variant="secondary" onClick={() => saveDay(plan.id, day.id)} loading={savingDay === day.id} disabled={savedDays.has(day.id)}>{savedDays.has(day.id) ? 'Saved' : 'Save as my workout'}</Button>
                  </div>
                )}
              </div>
              <ol className="mt-3 divide-y divide-line">
                {day.exercises.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <Link to={`/exercises/${entry.exercise.id}`} className="text-sm font-medium text-ink hover:underline">{entry.exercise.name}</Link>
                      <p className="text-xs text-muted">{entry.exercise.muscleGroups.map((m) => MUSCLE_LABELS[m]).join(', ')}{entry.note ? ` · ${entry.note}` : ''}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-ink">{entry.prescription}</p>
                      {entry.restSeconds > 0 && <p className="text-xs text-muted">Rest {entry.restSeconds} s</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          ))}
          {!user && <p className="text-sm text-muted"><Link to="/login" className="font-medium text-brand-700 underline underline-offset-2">Sign in</Link> to start a day of this plan and log your sets.</p>}
          <p className="text-xs text-muted">{SAFETY_NOTE}</p>
        </div>
      )}
    </div>
  );
}
