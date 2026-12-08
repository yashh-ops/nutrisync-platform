import { Link } from 'react-router-dom';
import { Card } from '../ui/Card.jsx';
import { ProgressBar } from '../ui/ProgressBar.jsx';
import { ProgressRing } from '../ui/ProgressRing.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useFoodLogVersion } from '../../hooks/useFoodLog.js';
import { getDay } from '../../services/mealService.js';
import { formatDayLabel } from '../../utils/dates.js';

const ROWS = [
  { key: 'proteinG', label: 'Protein' },
  { key: 'carbsG', label: 'Carbs' },
  { key: 'fatG', label: 'Fat' },
];

// The chosen day's totals against the person's targets, beside the food list so every add is visible at once.
// Real diary numbers only; with no target it shows totals without a ring.
export default function DaySummary({ date }) {
  const version = useFoodLogVersion();
  const { data } = useAsync(() => getDay(date), [date, version]);
  const day = data?.date === date ? data : null;
  return (
    <Card as="aside" aria-labelledby="day-summary-title" className="p-5">
      <h2 id="day-summary-title" className="font-display text-2xl font-normal text-ink">Your day</h2>
      <p className="text-sm text-muted">{formatDayLabel(date)}</p>
      {!day && <div className="mt-4 h-40 animate-pulse rounded-lg bg-brand-100" role="status" aria-label="Loading your day" />}
      {day && (
        <>
          {day.target && (
            <div className="mt-4 flex justify-center">
              <ProgressRing value={day.totals.calories} max={day.target.calories} size={132} stroke={11} over={day.progress.remaining.calories < 0} label={`${day.totals.calories} of ${day.target.calories} kilocalories eaten`}>
                <span className="font-display text-3xl font-normal leading-none tabular text-ink">{Math.round((day.totals.calories / day.target.calories) * 100)}%</span>
                <span className="mt-1 text-xs text-muted">of goal</span>
              </ProgressRing>
            </div>
          )}
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-baseline justify-between gap-3"><dt className="text-muted">Calories</dt><dd className="tabular font-semibold text-ink">{day.totals.calories.toLocaleString()}{day.target && <span className="font-normal text-muted"> / {day.target.calories.toLocaleString()} kcal</span>}</dd></div>
            {ROWS.map(({ key, label }) => (
              <div key={key}>
                <div className="flex items-baseline justify-between gap-3"><dt className="text-muted">{label}</dt><dd className="tabular font-semibold text-ink">{day.totals[key]} g{day.target && <span className="font-normal text-muted"> / {day.target[key]} g</span>}</dd></div>
                {day.target && <div className="mt-1.5"><ProgressBar value={day.totals[key]} max={day.target[key]} label={`${label} eaten`} over={day.progress.remaining[key] < 0} thin /></div>}
              </div>
            ))}
          </dl>
          {!day.target && <p className="mt-3 text-sm text-muted">No daily target yet. <Link to="/profile" className="font-medium text-brand-700 underline underline-offset-2">Set targets</Link></p>}
          <Link to={`/diary?date=${date}`} className="mt-5 inline-block text-sm font-medium text-brand-700 underline underline-offset-2">Open the diary</Link>
        </>
      )}
    </Card>
  );
}

// One line for phones: what is left today, so the full panel is not needed while adding food.
export function DayLine({ date }) {
  const version = useFoodLogVersion();
  const { data } = useAsync(() => getDay(date), [date, version]);
  const day = data?.date === date ? data : null;
  if (!day) return null;
  const left = day.progress?.remaining.calories;
  return <p className="mt-2 text-xs text-brand-800 tabular">{day.totals.calories.toLocaleString()} kcal logged{left === undefined ? '' : left >= 0 ? `, ${left.toLocaleString()} kcal left` : `, ${Math.abs(left).toLocaleString()} kcal above target`}</p>;
}
