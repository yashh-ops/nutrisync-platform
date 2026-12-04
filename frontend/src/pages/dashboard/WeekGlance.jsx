import { Link } from 'react-router-dom';
import DailyBars from '../../components/charts/DailyBars.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getOverview } from '../../services/progressService.js';
import { localDateKey, weekdayInitial } from '../../utils/dates.js';

// A small preview of the week's calories from the same overview the Progress page uses. Days without entries stay
// blank instead of showing as zero.
export default function WeekGlance() {
  const today = localDateKey();
  const { data, error, loading, reload } = useAsync(() => getOverview('week', today, today), [today]);
  const n = data?.nutrition;
  const summary = !data ? '' : n.daysLogged
    ? `${n.daysLogged} of ${data.daysElapsed} ${data.daysElapsed === 1 ? 'day' : 'days'} logged, averaging ${n.avgCalories.toLocaleString()} kcal.`
    : 'Nothing logged yet this week.';

  return (
    <Card as="section" aria-labelledby="week-title" className="flex h-full flex-col p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="week-title" className="font-display text-2xl font-normal text-ink">Your week</h2>
        <Link to="/progress" className="text-sm font-medium text-brand-700 underline underline-offset-2">Full progress</Link>
      </div>
      {loading && !data && <div role="status" aria-label="Loading your week"><Skeleton className="mt-4 h-40 w-full" /></div>}
      {error && <p className="mt-3 text-sm text-danger">Could not load your week. <Button variant="ghost" size="sm" onClick={reload}>Try again</Button></p>}
      {data && (
        <>
          <p className="mt-1 text-sm text-muted">{summary}</p>
          <div className="mt-3 h-40 flex-1" aria-hidden="true">
            <DailyBars data={data.days.map((d) => ({ date: d.date, value: d.calories, target: d.targetCalories }))} tick={weekdayInitial} valueLabel="Calories" targetLabel="Target" unit="kcal" />
          </div>
          <table className="sr-only">
            <caption>Calories per day this week</caption>
            <thead><tr><th scope="col">Date</th><th scope="col">Calories</th><th scope="col">Target</th></tr></thead>
            <tbody>{data.days.map((d) => <tr key={d.date}><td>{d.date}</td><td>{d.calories ?? 'no data'}</td><td>{d.targetCalories ?? 'no target'}</td></tr>)}</tbody>
          </table>
        </>
      )}
    </Card>
  );
}
