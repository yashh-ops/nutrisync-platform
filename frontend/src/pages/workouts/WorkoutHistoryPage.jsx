import { Dumbbell } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useStartWorkout } from '../../hooks/useStartWorkout.js';
import { getWorkoutSummary, listSessions } from '../../services/workoutLogService.js';
import { addDays, formatDayLabel, localDateKey } from '../../utils/dates.js';
import { formatDuration, formatWeight } from '../../utils/workoutLog.js';
import WorkoutTabs from './WorkoutTabs.jsx';

export default function WorkoutHistoryPage() {
  const { user } = useAuth();
  const unit = user.preferences?.weightUnit ?? 'kg';
  const today = localDateKey();
  const [page, setPage] = useState(1);
  const { start, starting } = useStartWorkout();

  const open = useAsync(() => listSessions({ status: 'in_progress', limit: 1 }), []);
  const list = useAsync(() => listSessions({ status: 'completed', page, limit: 10 }), [page]);
  const summary = useAsync(() => getWorkoutSummary(addDays(today, -27), today), [today]);

  const days = summary.data ?? [];
  const totals = days.reduce((t, d) => ({ sessions: t.sessions + d.sessions, sets: t.sets + d.setsCompleted, volume: t.volume + d.volumeKg }), { sessions: 0, sets: 0, volume: 0 });
  const inProgress = open.data?.items[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-ink">Workouts</h1>
        <p className="mt-1 text-sm text-muted">Your training history.</p>
      </div>
      <WorkoutTabs />

      {inProgress && (
        <Card className="flex flex-wrap items-center justify-between gap-3 bg-brand-50">
          <div><p className="text-sm font-semibold text-ink">Workout in progress</p><p className="text-xs text-muted">{inProgress.name} · {formatDayLabel(inProgress.date)}</p></div>
          <Link to={`/log/${inProgress.id}`} className="inline-flex items-center rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">Resume</Link>
        </Card>
      )}

      <Card as="section" aria-labelledby="recent-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="recent-title" className="text-xl font-medium text-ink">Last 4 weeks</h2>
          <Button size="sm" variant="secondary" onClick={() => start({ type: 'freeform' })} loading={starting}>Start a blank workout</Button>
        </div>
        {summary.loading && !summary.data && <Skeleton className="mt-3 h-12 w-full" />}
        {summary.error && <p className="mt-3 text-sm text-danger">Could not load totals. <button type="button" onClick={summary.reload} className="font-medium underline">Try again</button></p>}
        {summary.data && (days.length === 0
          ? <p className="mt-3 text-sm text-muted">No completed workouts in the last 4 weeks.</p>
          : (
            <dl className="mt-3 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-cream px-3 py-3"><dt className="text-xs text-muted">Workouts</dt><dd className="text-lg font-bold text-ink">{totals.sessions}</dd></div>
              <div className="rounded-xl bg-cream px-3 py-3"><dt className="text-xs text-muted">Sets</dt><dd className="text-lg font-bold text-ink">{totals.sets}</dd></div>
              <div className="rounded-xl bg-cream px-3 py-3"><dt className="text-xs text-muted">Weight lifted</dt><dd className="text-lg font-bold text-ink">{totals.volume > 0 ? formatWeight(totals.volume, unit) : '-'}</dd></div>
            </dl>
          ))}
      </Card>

      <section aria-labelledby="sessions-title">
        <h2 id="sessions-title" className="text-xl font-medium text-ink">Completed workouts</h2>
        {list.loading && !list.data && <div className="mt-3 space-y-3" role="status" aria-label="Loading workouts"><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></div>}
        {list.error && <Card className="mt-3"><EmptyState title="Could not load your workouts" description={list.error.message}><Button onClick={list.reload}>Try again</Button></EmptyState></Card>}
        {list.data && list.data.items.length === 0 && (
          <Card className="mt-3"><EmptyState icon={Dumbbell} title="No completed workouts yet" description="Start one from a workout plan, a saved workout, or a blank workout above." /></Card>
        )}
        {list.data && list.data.items.length > 0 && (
          <>
            <ul className="mt-3 space-y-3">
              {list.data.items.map((s) => (
                <Card as="li" key={s.id} className="list-none p-0">
                  <Link to={`/log/${s.id}`} className="block rounded-2xl p-4 hover:bg-brand-50">
                    <p className="text-xs text-muted">{formatDayLabel(s.date)}{s.durationSeconds != null && ` · ${formatDuration(s.durationSeconds)}`}</p>
                    <p className="mt-1 font-medium text-ink">{s.name}</p>
                    <p className="mt-1 text-xs text-muted">{s.exerciseCount} {s.exerciseCount === 1 ? 'exercise' : 'exercises'} · {s.setsCompleted} {s.setsCompleted === 1 ? 'set' : 'sets'}{s.volumeKg > 0 && ` · ${formatWeight(s.volumeKg, unit)} lifted`}</p>
                  </Link>
                </Card>
              ))}
            </ul>
            <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
          </>
        )}
      </section>
    </div>
  );
}
