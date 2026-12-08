import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { ProgressBar } from '../../components/ui/ProgressBar.jsx';
import { ProgressRing } from '../../components/ui/ProgressRing.jsx';
import { useCountUp } from '../../hooks/useCountUp.js';

const MACROS = [
  { key: 'proteinG', label: 'Protein' },
  { key: 'carbsG', label: 'Carbs' },
  { key: 'fatG', label: 'Fat' },
];

// The day's nutrition as one composed figure: a ring for the share of the calorie target, the calorie numbers beside it,
// and a tile for each macro. All numbers are saved entries against the person's target; with no target there is nothing
// to fill, so only the totals are shown.
export default function TodayCard({ day }) {
  const { totals, target, progress } = day;
  const calories = useCountUp(totals.calories);
  const over = progress ? progress.remaining.calories < 0 : false;
  const percent = target && target.calories > 0 ? Math.round((totals.calories / target.calories) * 100) : null;

  return (
    <Card as="section" aria-labelledby="today-title" className="h-full p-5 sm:p-6">
      <h2 id="today-title" className="font-display text-2xl font-normal text-ink">Today's nutrition</h2>
      <div className="mt-5 flex items-center gap-5">
        {target ? (
          <ProgressRing value={totals.calories} max={target.calories} size={128} stroke={11} over={over} label={`${totals.calories} of ${target.calories} kilocalories eaten`}>
            <span className="font-display text-3xl font-normal leading-none tabular text-ink">{percent}%</span>
            <span className="mt-1 text-xs text-muted">of goal</span>
          </ProgressRing>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">Calories</p>
          <p className="mt-0.5 font-display text-4xl font-normal leading-none tabular text-ink">
            {calories.toLocaleString()}
            {target && <span className="text-base text-muted"> / {target.calories.toLocaleString()} kcal</span>}
            {!target && <span className="text-base text-muted"> kcal</span>}
          </p>
          {target && <div className="mt-3"><ProgressBar value={totals.calories} max={target.calories} label="Calories eaten" over={over} /></div>}
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-2.5">
        {MACROS.map(({ key, label }) => (
          <div key={key} className="rounded-lg bg-cream px-3 py-2.5">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-0.5 text-base font-semibold tabular text-ink">{totals[key]} <span className="text-xs font-normal text-muted">g</span></dd>
            {target && (
              <>
                <dd className="text-xs text-muted">/ {target[key]} g</dd>
                <dd className="mt-1.5"><ProgressBar value={totals[key]} max={target[key]} label={`${label} eaten`} over={progress.remaining[key] < 0} thin /></dd>
              </>
            )}
          </div>
        ))}
      </dl>

      <p className="mt-4 text-sm text-muted">
        {target
          ? progress.remaining.calories >= 0
            ? `${progress.remaining.calories.toLocaleString()} kcal left today${target.source === 'calculated' ? ', from an estimated target.' : ', from your own target.'}`
            : `${Math.abs(progress.remaining.calories).toLocaleString()} kcal above your target today.`
          : <>No daily target yet. <Link to="/onboarding" className="font-medium text-brand-700 underline underline-offset-2">Add your details</Link> or <Link to="/profile" className="font-medium text-brand-700 underline underline-offset-2">set your own targets</Link>.</>}
        {totals.entryCount > 0 && <span className="block text-xs">Fibre {totals.fiberG} g{totals.entriesMissingFiber > 0 ? ` (not known for ${totals.entriesMissingFiber} ${totals.entriesMissingFiber === 1 ? 'item' : 'items'}, so the real amount may be higher)` : ''}</span>}
      </p>
    </Card>
  );
}
