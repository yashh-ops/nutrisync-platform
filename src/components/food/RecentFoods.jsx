import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Thumb } from '../ui/Thumb.jsx';
import { MEAL_LABELS } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useFoodLogVersion } from '../../hooks/useFoodLog.js';
import { getRecent } from '../../services/mealService.js';
import { logRecent } from '../../utils/logFood.jsx';

// "Log again": the foods this person ate lately, with the portion they used last time. One tap adds the same thing to
// the chosen meal. Shows nothing until there is something real to show (a new account has no history).
export default function RecentFoods({ mealType, date, title = 'Log again', className = '', onAdded }) {
  const version = useFoodLogVersion();
  const { data } = useAsync(() => getRecent(10), [version]);
  const [busy, setBusy] = useState('');
  if (!data || data.length === 0) return null;

  async function add(item) {
    setBusy(item.foodId);
    const entry = await logRecent({ item, mealType, date, quiet: Boolean(onAdded) });
    if (entry && onAdded) onAdded({ entry, name: item.name, calories: item.calories, mealType });
    setBusy('');
  }

  return (
    <section aria-label={title} className={className}>
      <h2 className="text-base font-semibold text-ink">{title} <span className="text-sm font-normal text-muted">to {MEAL_LABELS[mealType].toLowerCase()}</span></h2>
      <ul className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {data.map((item) => (
          <li key={item.foodId} className="shrink-0">
            <button type="button" onClick={() => add(item)} disabled={busy !== ''} aria-label={`Add ${item.name}, ${item.label}, to ${MEAL_LABELS[mealType].toLowerCase()}`}
              className="flex min-h-[56px] max-w-[16rem] items-center gap-2.5 rounded-xl border border-line bg-card py-1.5 pl-1.5 pr-3 text-left transition-[background-color,transform] active:scale-95 hover:bg-brand-50 disabled:opacity-60">
              <Thumb src={item.image} kind="foods" slug={item.slug} width={120} ratio="" className="h-11 w-11 shrink-0 rounded-lg" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-ink">{item.name}</span>
                <span className="block truncate text-xs text-muted">{item.label} · {item.calories} kcal</span>
              </span>
              <Plus className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
