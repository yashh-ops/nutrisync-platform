import { Plus, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { mealForNow } from '../../components/layout/QuickActions.jsx';
import DaySummary from '../../components/food/DaySummary.jsx';
import DietChips from '../../components/food/DietChips.jsx';
import RecentFoods from '../../components/food/RecentFoods.jsx';
import { Card } from '../../components/ui/Card.jsx';
import TabRow from '../../components/ui/TabRow.jsx';
import { quickPicksFor } from '../../constants/quickPicks.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import FoodPicture from '../../components/food/FoodPicture.jsx';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { listFoods } from '../../services/foodService.js';
import { localDateKey } from '../../utils/dates.js';
import { dietQuery, resolveDiet } from '../../utils/diet.js';
import { defaultPortion, logFood, portionLabel, previewNutrition } from '../../utils/logFood.jsx';

// The page for putting food into the diary: pick the meal (already set from the time of day), type a food, tap +.
// It is its own page, separate from the food browser (/foods), so adding a meal never means wading through filters.
export default function AddFoodPage() {
  usePageMeta({ title: 'Add food' });
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const searchRef = useRef(null);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') ?? '') ? params.get('date') : localDateKey();
  const requested = params.get('meal');
  const [meal, setMeal] = useState(MEAL_ORDER.includes(requested) ? requested : mealForNow());
  const [text, setText] = useState(params.get('q') ?? '');
  const q = useDebounced(text.trim(), 250);
  const [busy, setBusy] = useState('');

  const dietParam = params.get('diet') ?? '';
  const resolved = resolveDiet(user, dietParam);
  const diet = dietQuery(user, resolved);
  const chooseDiet = (v) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    const value = v || (resolved.fromProfile || dietParam ? 'all' : '');
    if (value) next.set('diet', value); else next.delete('diet');
    return next;
  }, { replace: true });

  useEffect(() => { searchRef.current?.focus(); }, []);

  const results = useAsync(async () => (q ? listFoods({ q, diet: diet || undefined, limit: 10 }) : null), [q, diet]);

  async function add(food) {
    setBusy(food.id);
    await logFood({ food, mealType: meal, date });
    setBusy('');
  }

  const dayLabel = date === localDateKey() ? 'today' : date;

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-5 animate-rise">
        <p className="text-sm font-medium text-muted">Food diary</p>
        <h1 className="mt-1 font-display text-4xl font-normal leading-[1.08] text-ink sm:text-5xl">Add food</h1>
        <p className="mt-2 text-base text-muted">Type a food and tap + to add one serving to {MEAL_LABELS[meal].toLowerCase()} {dayLabel}.</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0">
          <TabRow label="Meal" value={meal} onChange={setMeal} options={MEAL_ORDER.map((m) => ({ value: m, label: MEAL_LABELS[m] }))} />

          <div className="relative mt-5">
            <label htmlFor="add-food-search" className="sr-only">Search a food</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input id="add-food-search" ref={searchRef} type="search" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off"
              placeholder="Search a food, for example roti, paneer or banana" className="w-full rounded-full border border-line bg-card py-3.5 pl-12 pr-4 text-base shadow-soft" />
          </div>

          <DietChips value={resolved.diet} onChange={chooseDiet} fromProfile={resolved.fromProfile} noun="foods" className="mt-4" />

          {q ? (
            <section aria-label="Search results" aria-live="polite" className="mt-5">
              {results.loading && !results.data && <div role="status" aria-label="Searching" className="space-y-2">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>}
              {results.error && <Card><p className="text-sm text-danger">Could not search. Check your connection and try again.</p></Card>}
              {results.data && results.data.items.length === 0 && (
                <Card className="text-center">
                  <p className="font-medium text-ink">No foods found for "{q}"{diet ? ' on your diet' : ''}.</p>
                  <p className="mt-1 text-sm text-muted">Try another spelling{resolved.fromProfile ? ' or tap All above to include every diet' : ''}.</p>
                </Card>
              )}
              {results.data && results.data.items.length > 0 && (
                <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card shadow-soft">
                  {results.data.items.map((food) => {
                    const portion = defaultPortion(food);
                    const n = previewNutrition(food, portion);
                    return (
                      <li key={food.id} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
                        <Link to={`/foods/${food.id}`} className="flex min-w-0 flex-1 items-center gap-3" aria-label={`${food.name}: choose a different amount`}>
                          <FoodPicture food={food} width={140} className="h-12 w-12 shrink-0 rounded-lg" />
                          <span className="min-w-0">
                            <span className="block truncate text-base font-medium text-ink">{food.name}</span>
                            <span className="block truncate text-sm text-muted">{portionLabel(food, portion)} · {n.calories} kcal · P {n.proteinG} g</span>
                          </span>
                        </Link>
                        <button type="button" onClick={() => add(food)} disabled={busy !== ''} aria-label={`Add ${food.name} to ${MEAL_LABELS[meal].toLowerCase()}`}
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white transition-[transform,background-color] hover:bg-brand-900 active:scale-90 disabled:opacity-60"><Plus className="h-6 w-6" aria-hidden="true" /></button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="mt-3 text-sm text-muted">Need a different amount? Tap the food's name. <Link to={`/foods?q=${encodeURIComponent(q)}&meal=${meal}&date=${date}`} className="font-medium text-brand-700 underline underline-offset-2">Open in the food browser</Link></p>
            </section>
          ) : (
            <div className="mt-7 space-y-7">
              <section aria-label={`Quick picks for ${MEAL_LABELS[meal].toLowerCase()}`}>
                <h2 className="font-display text-xl font-normal text-ink">Quick picks for {MEAL_LABELS[meal].toLowerCase()}</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {quickPicksFor(meal, resolved.diet).map((name) => (
                    <li key={name}><button type="button" onClick={() => setText(name)} className="min-h-[44px] rounded-full border border-line bg-card px-4 text-sm font-medium text-ink transition-colors hover:border-brand-700 hover:bg-brand-50 active:scale-95">{name}</button></li>
                  ))}
                </ul>
              </section>
              <RecentFoods mealType={meal} date={date} />
              <p className="text-sm text-muted">Looking for something else? Type it above, or <Link to={`/foods?meal=${meal}&date=${date}`} className="font-medium text-brand-700 underline underline-offset-2">browse every food</Link>.</p>
            </div>
          )}
        </div>
        <aside aria-label="Your day" className="hidden lg:block"><div className="sticky top-6"><DaySummary date={date} /></div></aside>
      </div>
    </div>
  );
}
