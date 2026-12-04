import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MEAL_LABELS } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useFoodLogVersion } from '../../hooks/useFoodLog.js';
import { getDay } from '../../services/mealService.js';

// A small bar that floats above the page while you add foods: what the meal adds up to so far, and a way to finish.
// It appears once the meal has something in it and updates after every add or undo.
export default function MealTray({ mealType, date }) {
  const version = useFoodLogVersion();
  const { data } = useAsync(() => getDay(date), [date, version]);
  const meal = data?.date === date ? data.meals[mealType] : null;
  if (!meal || meal.entries.length === 0) return null;
  const count = meal.entries.length;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[5.25rem] z-10 flex justify-center px-4 md:bottom-6 md:left-64">
      <Link to={`/diary?date=${date}`} className="pointer-events-auto flex w-full max-w-md animate-pop items-center gap-3 rounded-xl bg-brand-900 px-4 py-3 text-white shadow-float transition-transform active:scale-[0.98]">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{MEAL_LABELS[mealType]}: {count} {count === 1 ? 'item' : 'items'}</span>
          <span className="block text-xs text-white/75 tabular">{meal.totals.calories} kcal · P {meal.totals.proteinG} g · C {meal.totals.carbsG} g · F {meal.totals.fatG} g</span>
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-semibold">Done <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
      </Link>
    </div>
  );
}
