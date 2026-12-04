import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';

// Four buttons to choose the meal. One tap, no dropdown.
export function MealPicker({ value, onChange, label = 'Meal', className = '' }) {
  return (
    <div role="radiogroup" aria-label={label} className={`grid grid-cols-4 gap-1.5 ${className}`}>
      {MEAL_ORDER.map((type) => {
        const active = value === type;
        return (
          <button key={type} type="button" role="radio" aria-checked={active} onClick={() => onChange(type)}
            className={`min-h-[44px] rounded-lg border px-1 text-sm font-medium transition-[background-color,transform] active:scale-95 ${active ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-card text-ink hover:bg-brand-50'}`}>
            {MEAL_LABELS[type]}
          </button>
        );
      })}
    </div>
  );
}
