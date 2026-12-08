import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ProgressBar } from '../../components/ui/ProgressBar.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { listGoals } from '../../services/progressService.js';
import { localDateKey } from '../../utils/dates.js';
import { goalTitle } from './goalText.js';

// Goal progress for the dashboard, calculated by the server from saved records.
export default function GoalsSnapshot() {
  const { user } = useAuth();
  const prefs = user.preferences ?? {};
  const { data, error, loading, reload } = useAsync(() => listGoals('active', localDateKey()), []);
  const shown = (data ?? []).slice(0, 3);

  return (
    <Card as="section" aria-labelledby="goals-snap-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="goals-snap-title" className="text-xl font-medium text-ink">Goals</h2>
        <Link to="/progress/goals" className="text-sm font-medium text-brand-700 underline underline-offset-2">All goals</Link>
      </div>
      {loading && !data && <div role="status" aria-label="Loading goals"><Skeleton className="mt-4 h-12 w-full" /></div>}
      {error && <p className="mt-3 text-sm text-danger">Could not load goals. <Button variant="ghost" size="sm" onClick={reload}>Try again</Button></p>}
      {data && data.length === 0 && (<><p className="mt-3 text-sm text-muted">No goals yet. They are optional.</p><div className="mt-3"><ButtonLink to="/progress/goals" size="sm" variant="secondary">Add a goal</ButtonLink></div></>)}
      {shown.length > 0 && (
        <ul className="mt-3 space-y-4">
          {shown.map((g) => {
            const measurement = g.type === 'measurement_target';
            const value = measurement ? g.progress.percent : Math.min(g.progress.current.count, g.progress.current.target);
            const max = measurement ? 100 : g.progress.current.target;
            return (
              <li key={g.id}>
                <p className="text-sm text-ink">{goalTitle(g, prefs)}</p>
                <div className="mt-1.5"><ProgressBar value={value} max={max} label={goalTitle(g, prefs)} /></div>
                <p className="mt-1 text-xs text-muted">{measurement ? (g.progress.reached ? 'Reached' : `${g.progress.percent}% of the way`) : `${g.progress.current.count} of ${g.progress.current.target} this week`}</p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
