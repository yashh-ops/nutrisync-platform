import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import TabRow from '../ui/TabRow.jsx';

// Four buttons to choose the meal. One tap, no dropdown.
// `compact` makes small pills in a row (for a toolbar); the default is four equal large buttons (for a sheet).
export function MealPicker({ value, onChange, label = 'Meal', className = '', compact = false }) {
  if (compact) return <TabRow label={label} className={className} options={MEAL_ORDER.map((m) => ({ value: m, label: MEAL_LABELS[m] }))} value={value} onChange={onChange} />;
  return (
    <div role="radiogroup" aria-label={label} className={`${compact ? 'flex flex-wrap gap-1.5' : 'grid grid-cols-4 gap-1.5'} ${className}`}>
      {MEAL_ORDER.map((type) => {
        const active = value === type;
        return (
          <button key={type} type="button" role="radio" aria-checked={active} onClick={() => onChange(type)}
            className={`${compact ? 'min-h-[40px] rounded-full px-3.5' : 'min-h-[44px] rounded-lg px-1'} border text-sm font-medium transition-[background-color,transform] active:scale-95 ${active ? 'border-brand-800 bg-brand-800 text-cream' : 'border-line bg-card text-ink hover:bg-brand-50'}`}>
            {MEAL_LABELS[type]}
          </button>
        );
      })}
    </div>
  );
}
