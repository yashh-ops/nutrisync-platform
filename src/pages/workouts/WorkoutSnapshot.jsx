import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { UI_IMAGES } from '../../constants/uiImages.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { getWorkoutSummary, listSessions } from '../../services/workoutLogService.js';
import { addDays, localDateKey } from '../../utils/dates.js';

// Workout activity for the dashboard, from saved sessions only. A quiet week is just information.
export default function WorkoutSnapshot() {
  useAuth();
  const today = localDateKey();
  const { data, error, loading, reload } = useAsync(
    async () => ({ days: await getWorkoutSummary(addDays(today, -6), today), open: (await listSessions({ status: 'in_progress', limit: 1 })).items[0] }),
    [today]
  );
  const sessions = data?.days.reduce((n, d) => n + d.sessions, 0) ?? 0;
  const sets = data?.days.reduce((n, d) => n + d.setsCompleted, 0) ?? 0;

  return (
    <Card as="section" aria-labelledby="workouts-heading" className="flex h-full flex-col overflow-hidden p-0">
      <img src={UI_IMAGES.dumbbells} alt="" loading="lazy" decoding="async" className="h-28 w-full object-cover object-[50%_60%]" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="workouts-heading" className="font-display text-2xl font-normal text-ink">Your workouts</h2>
          <Link to="/workout-history" className="text-sm font-medium text-brand-700 underline underline-offset-2">History</Link>
        </div>
        {loading && !data && <div role="status" aria-label="Loading workouts"><Skeleton className="mt-4 h-10 w-full" /></div>}
        {error && <p className="mt-3 text-sm text-danger">Could not load workouts. <Button variant="ghost" size="sm" onClick={reload}>Try again</Button></p>}
        {data && (
          <>
            {data.open && (
              <p className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">
                <span>Workout in progress: {data.open.name}</span>
                <Link to={`/log/${data.open.id}`} className="font-semibold underline underline-offset-2">Resume</Link>
              </p>
            )}
            {sessions > 0
              ? <p className="mt-3 font-display text-3xl font-normal tabular text-ink">{sessions} <span className="font-sans text-sm text-muted">{sessions === 1 ? 'workout' : 'workouts'} · {sets} {sets === 1 ? 'set' : 'sets'} in the last 7 days</span></p>
              : <p className="mt-3 text-sm text-muted">No workouts logged in the last 7 days.</p>}
            {!data.open && <div className="mt-auto pt-4"><ButtonLink to="/workouts" size="sm">Start workout</ButtonLink></div>}
          </>
        )}
      </div>
    </Card>
  );
}
