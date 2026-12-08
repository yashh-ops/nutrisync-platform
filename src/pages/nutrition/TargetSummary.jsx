import { FIELD_LABELS } from '../../constants/profileOptions.js';

const TILES = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'proteinG', label: 'Protein', unit: 'g' },
  { key: 'carbsG', label: 'Carbs', unit: 'g' },
  { key: 'fatG', label: 'Fat', unit: 'g' },
  { key: 'fiberG', label: 'Fibre', unit: 'g' },
];

// Shows daily targets and always says whether they are calculated estimates or set by the user.
export default function TargetSummary({ target, isEstimate, disclaimer, showHow = true }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded px-2.5 py-0.5 text-xs font-medium ${isEstimate ? 'bg-brand-100 text-brand-800' : 'bg-accent/20 text-ink'}`}>
          {isEstimate ? 'Calculated estimate' : 'Set by you'}
        </span>
        <span className="text-xs text-muted">Since {target.effectiveFrom}</span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {TILES.filter(({ key }) => target[key] !== undefined && target[key] !== null).map(({ key, label, unit }) => (
          <div key={key} className="rounded-xl bg-cream px-3 py-3">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-0.5 text-lg font-bold text-ink">
              {target[key].toLocaleString()} <span className="text-xs font-medium text-muted">{unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      {showHow && (
        <details className="mt-4 rounded-xl border border-line px-4 py-3 text-sm">
          <summary className="cursor-pointer font-medium text-ink">How is this calculated?</summary>
          {isEstimate && target.basis ? (
            <div className="mt-3 space-y-2 text-muted">
              <p>
                Resting energy {target.basis.bmr.toLocaleString()} kcal, daily energy {target.basis.tdee.toLocaleString()} kcal
                {target.basis.adjustmentPercent !== 0 && `, adjusted ${target.basis.adjustmentPercent > 0 ? '+' : ''}${target.basis.adjustmentPercent}% for your goal`}.
              </p>
              <ul className="list-disc space-y-1 pl-5">
                {(target.assumptions ?? []).map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-muted">You entered these numbers yourself, so nothing was calculated. Use "Use calculated targets" to switch back.</p>
          )}
        </details>
      )}
      {disclaimer && <p className="mt-3 text-xs text-muted">{disclaimer}</p>}
    </div>
  );
}

// "dateOfBirth, weightKg" -> "date of birth and weight"
export function describeMissing(missing = []) {
  const names = missing.map((field) => FIELD_LABELS[field] ?? field);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
