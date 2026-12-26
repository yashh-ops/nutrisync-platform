import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { openQuickAdd } from '../../hooks/useQuickAdd.js';
import { Card } from '../../components/ui/Card.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';

// The four meals as a list, not four identical cards. Each row opens the diary; the round button adds food to that meal.
export default function TodayMeals({ day, date }) {
  return (
    <Card as="section" aria-labelledby="meals-title" className="h-full p-0">
      <div className="flex items-baseline justify-between gap-3 px-5 pt-5">
        <h2 id="meals-title" className="font-display text-2xl font-normal text-ink">Today's meals</h2>
        <Link to="/diary" className="text-sm font-medium text-brand-700 underline underline-offset-2">Food diary</Link>
      </div>
      <ul className="mt-3 divide-y divide-line border-t border-line">
        {MEAL_ORDER.map((type, index) => {
          const { entries, totals, image } = day.meals[type];
          const slugs = entries.map((e) => e.foodSlug).filter(Boolean);
          const names = entries.slice(0, 2).map((e) => e.foodName).join(', ');
          return (
            <li key={type} className="flex animate-rise items-center gap-3 px-4 py-3" style={{ animationDelay: `${index * 60}ms` }}>
              <Link to="/diary" className="flex min-w-0 flex-1 items-center gap-3">
                <Thumb src={image} kind="foods" slugs={slugs} width={160} ratio="" className="h-12 w-12 shrink-0 rounded-lg" />
                <span className="min-w-0">
                  <span className="block text-base font-medium text-ink">{MEAL_LABELS[type]}</span>
                  <span className="block truncate text-sm text-muted">{entries.length ? `${names}${entries.length > 2 ? ` and ${entries.length - 2} more` : ''}` : 'Nothing logged yet'}</span>
                </span>
              </Link>
              {entries.length > 0 && <span className="text-sm tabular text-ink">{totals.calories}<span className="text-xs text-muted"> kcal</span></span>}
              <button type="button" onClick={() => openQuickAdd({ meal: type, focus: 'food' })} aria-label={`Add food to ${MEAL_LABELS[type].toLowerCase()}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-brand-700 transition-[transform,background-color] hover:bg-brand-50 active:scale-90">
                <Plus className="h-5 w-5" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
