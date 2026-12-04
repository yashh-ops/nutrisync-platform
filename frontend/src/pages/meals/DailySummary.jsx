import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { ProgressBar } from '../../components/ui/ProgressBar.jsx';

// One tile per measure: the value, the target, a bar and the percentage.
const TILES = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'proteinG', label: 'Protein', unit: 'g' },
  { key: 'carbsG', label: 'Carbs', unit: 'g' },
  { key: 'fatG', label: 'Fat', unit: 'g' },
];

// `day` is the response of GET /meals. Used on the dashboard and the food diary.
export default function DailySummary({ day }) {
  const { totals, target, progress } = day;
  const remainingCalories = progress?.remaining.calories;

  return (
    <section aria-labelledby="summary-title">
      <h2 id="summary-title" className="text-lg font-semibold text-ink">Today's totals</h2>
      <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {TILES.map(({ key, label, unit }) => {
          const value = totals[key];
          const over = progress ? progress.remaining[key] < 0 : false;
          return (
            <Card key={key} className="p-4">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular text-ink">
                {value.toLocaleString()}
                <span className="text-sm font-medium text-muted"> {target ? `/ ${target[key].toLocaleString()} ` : ''}{unit}</span>
              </dd>
              {target && (
                <>
                  <div className="mt-3"><ProgressBar value={value} max={target[key]} label={`${label} eaten`} over={over} /></div>
                  <p className="mt-1.5 text-xs text-muted">{progress.percent[key] ?? 0}% of target</p>
                </>
              )}
            </Card>
          );
        })}
      </dl>

      {target ? (
        <p className="mt-3 text-sm text-muted">
          {remainingCalories >= 0
            ? `${remainingCalories.toLocaleString()} kcal left today`
            : `${Math.abs(remainingCalories).toLocaleString()} kcal above your target`}
          {target.source === 'calculated' ? ' (estimated target)' : ' (your own target)'}
        </p>
      ) : (
        <p className="mt-3 text-sm text-muted">
          You have no daily target yet. <Link to="/profile" className="font-medium text-brand-700 underline underline-offset-2">Add your details or set your own targets</Link> to see how much is left.
        </p>
      )}

      {totals.entryCount > 0 && (
        <p className="mt-1 text-xs text-muted">
          Fibre: {totals.fiberG} g
          {totals.entriesMissingFiber > 0 && ` (not known for ${totals.entriesMissingFiber} ${totals.entriesMissingFiber === 1 ? 'item' : 'items'}, so the real amount may be higher)`}
        </p>
      )}
      {totals.entryCount === 0 && <p className="mt-1 text-sm text-muted">Nothing logged for this day.</p>}
    </section>
  );
}
