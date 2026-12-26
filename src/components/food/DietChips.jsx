import { DIET_CHIPS } from '../../utils/diet.js';

// One row of diet chips (All, Veg, Non-veg, Egg, Vegan). `value` is the active choice, '' meaning everything.
export default function DietChips({ value, onChange, fromProfile = false, noun = 'foods', className = '' }) {
  return (
    <div className={className}>
      <div role="group" aria-label="Diet" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0">
        {DIET_CHIPS.map(({ value: v, label }) => {
          const active = value === v;
          return (
            <button key={v || 'all'} type="button" aria-pressed={active} onClick={() => onChange(v)}
              className={`min-h-[40px] shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${active ? 'border-brand-800 bg-brand-800 text-cream' : 'border-line bg-card text-ink hover:bg-brand-50'}`}>{label}</button>
          );
        })}
      </div>
      {fromProfile && <p className="mt-2 text-xs text-muted">Showing {noun} that fit your diet from your profile. Tap All to see everything.</p>}
    </div>
  );
}
