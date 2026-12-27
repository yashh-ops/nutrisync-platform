import { Plus, Search, SearchX, SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { cuisineLabel } from '../../constants/foodOptions.js';
import { MEAL_LABELS, MEAL_ORDER, guessMeal } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { listFoodCategories, listFoods } from '../../services/foodService.js';
import { localDateKey, isDateKey, formatDayLabel } from '../../utils/dates.js';
import { defaultPortion, logFood, portionLabel, previewNutrition } from '../../utils/logFood.jsx';
import { MealPicker } from '../../components/food/MealPicker.jsx';
import DaySummary from '../../components/food/DaySummary.jsx';
import DietChips from '../../components/food/DietChips.jsx';
import FoodFilterSheet from '../../components/food/FoodFilterSheet.jsx';
import FoodPicture from '../../components/food/FoodPicture.jsx';
import { dietQuery, resolveDiet } from '../../utils/diet.js';
import MealTray from '../../components/food/MealTray.jsx';
import QuickAddSheet from '../../components/food/QuickAddSheet.jsx';
import RecentFoods from '../../components/food/RecentFoods.jsx';

// An image-led card: picture (or a designed category placeholder), name, serving and the numbers that matter.
// Signed in: tap the card to choose the amount (a sheet opens), or tap + to add one serving straight away (with Undo).
// Signed out: the card opens the food's page.
function FoodCard({ food, carry, signedIn, adding, onOpen, onQuickAdd }) {
  const n = food.nutrition;
  const portion = defaultPortion(food);
  const perServing = food.servings.length > 0;
  const body = (
    <>
      <FoodPicture food={food} className="aspect-[4/3] w-full" />
      <div className="p-3 pr-14">
        <h2 className="line-clamp-2 min-h-[2.5rem] text-[15px] font-semibold leading-tight text-ink">{food.name}</h2>
        <p className="mt-1 truncate text-sm text-ink">{perServing ? `${portionLabel(food, portion)} · ${previewNutrition(food, portion).calories} kcal` : `${n.calories} kcal per 100 ${food.baseUnit}`}</p>
        <p className="mt-0.5 truncate text-xs text-muted">P {n.proteinG} g · C {n.carbsG} g · F {n.fatG} g per 100 {food.baseUnit}</p>
      </div>
    </>
  );
  return (
    <Card as="li" className="relative animate-rise list-none overflow-hidden p-0">
      {signedIn ? (
        <button type="button" onClick={() => onOpen(food)} aria-label={`${food.name}: choose an amount`} className="group block w-full text-left transition-colors hover:bg-brand-50">{body}</button>
      ) : (
        <Link to={`/foods/${food.id}${carry}`} className="group block transition-colors hover:bg-brand-50">{body}</Link>
      )}
      {signedIn && (
        <button type="button" onClick={() => onQuickAdd(food)} disabled={adding} aria-label={`Add ${portionLabel(food, portion)} of ${food.name}`} aria-busy={adding || undefined}
          className="absolute bottom-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-brand-700 bg-card text-brand-700 transition-[transform,background-color,color] hover:bg-brand-700 hover:text-white active:scale-90 disabled:opacity-100 aria-busy:cursor-progress">
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </Card>
  );
}

export default function FoodsPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();

  // Filters live in the URL, so the back button and shared links work.
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const cuisine = params.get('cuisine') ?? '';
  const sort = params.get('sort') ?? 'name';
  const page = Math.max(1, Number(params.get('page')) || 1);
  // Which meal and day foods are added to. It starts from the link (the diary and dashboard "+" buttons set it) or from
  // the time of day, and the person can change the meal with one tap, so they never have to leave this list.
  const diaryDate = isDateKey(params.get('date')) ? params.get('date') : localDateKey();
  const [activeMeal, setActiveMeal] = useState(MEAL_ORDER.includes(params.get('meal')) ? params.get('meal') : guessMeal());
  const [sheetFood, setSheetFood] = useState(null);
  const [addingId, setAddingId] = useState('');
  const searchRef = useRef(null);
  const carry = user ? `?meal=${activeMeal}&date=${diaryDate}` : '';

  // Opened from "Log food": put the cursor in the search box so typing can start at once.
  useEffect(() => {
    if (user && params.get('focus') === '1') searchRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function quickAdd(food) {
    setAddingId(food.id);
    await logFood({ food, mealType: activeMeal, date: diaryDate });
    setAddingId('');
  }

  function setParam(key, value) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.delete('page'); // a new filter starts on page 1
      return next;
    }, { replace: key === 'q' });
  }

  const [search, setSearch] = useState(q);
  const debouncedSearch = useDebounced(search.trim(), 300);
  useEffect(() => {
    if (debouncedSearch !== q) setParam('q', debouncedSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // The list opens on the saved diet from the profile (if any); the Veg / Non-veg / Egg / Vegan chips change it.
  const dietParam = params.get('diet') ?? '';
  const resolved = resolveDiet(user, dietParam);
  const diet = dietQuery(user, resolved);
  const chooseDiet = (v) => setParam('diet', v || (resolved.fromProfile || dietParam ? 'all' : ''));

  const categories = useAsync(listFoodCategories, []);
  const { data, error, loading, reload } = useAsync(
    () => listFoods({ q: q || undefined, category: category || undefined, cuisine: cuisine || undefined, diet: diet || undefined, sort, page, limit: 12 }),
    [q, category, cuisine, diet, sort, page]
  );

  const hasFilters = Boolean(q || category || cuisine || dietParam);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const moreActive = [cuisine, category, sort !== 'name' ? sort : ''].filter(Boolean).length; // filters that live in the sheet
  const showSampleNote = data?.items.some((f) => f.dataSource?.kind === 'sample' || !f.verified);

  function clearFilters() {
    setSearch('');
    setParams({}, { replace: true });
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader tone="compact" title={user ? 'Foods' : 'Foods'} description={user ? 'Find a food and add it to your diary. The list follows your diet.' : 'Search the food database. Values are per 100 g or 100 ml unless stated.'} />
      <div className={user ? 'grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]' : ''}>
        <div className="min-w-0">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <label htmlFor="food-search" className="sr-only">Search foods</label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input id="food-search" ref={searchRef} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search foods, for example roti or paneer"
                className="w-full rounded-full border border-line bg-card py-3 pl-11 pr-4 text-sm" />
            </div>
            <button type="button" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog"
              className="relative flex min-h-[46px] shrink-0 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-medium text-ink transition-colors hover:bg-brand-50">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">More filters</span><span className="sm:hidden">Filters</span>
              {moreActive > 0 && <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-800 px-1 text-xs font-semibold text-cream">{moreActive}</span>}
            </button>
          </div>

          <DietChips value={resolved.diet} onChange={chooseDiet} fromProfile={resolved.fromProfile} noun="foods" className="mt-3" />

          {user && (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2" role="group" aria-label="Meal to add to">
              <p className="text-sm text-muted">Add to <span className="text-ink">{formatDayLabel(diaryDate).toLowerCase()}</span></p>
              <MealPicker value={activeMeal} onChange={setActiveMeal} compact />
            </div>
          )}
          {user && !q && !category && !cuisine && !dietParam && <RecentFoods mealType={activeMeal} date={diaryDate} className="mt-4" />}

          {showSampleNote && (
            <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
              Some values here are approximate sample data and have not been verified. Check food labels for exact figures.
            </p>
          )}

          <section aria-label="Results" aria-live="polite" className="mt-5">
            {loading && !data && (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-3" role="status" aria-label="Loading foods">
                {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-60" />)}
              </div>
            )}
            {error && <Card><EmptyState title="Could not load foods" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
            {data && data.items.length === 0 && (
              <Card>
                <EmptyState icon={SearchX} title="No foods found" description={hasFilters ? 'Try a different search or clear the filters.' : 'There are no published foods yet.'}>
                  {hasFilters && <Button onClick={clearFilters}>Clear filters</Button>}
                </EmptyState>
              </Card>
            )}
            {data && data.items.length > 0 && (
              <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
                <p className="mb-3 text-sm text-muted">{data.pagination.total} {data.pagination.total === 1 ? 'food' : 'foods'}</p>
                <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4">
                  {data.items.map((food) => <FoodCard key={food.id} food={food} carry={carry} signedIn={Boolean(user)} adding={addingId === food.id} onOpen={setSheetFood} onQuickAdd={quickAdd} />)}
                </ul>
                <Pagination page={page} totalPages={data.pagination.totalPages} onChange={(p) => setParam('page', p > 1 ? String(p) : '')} />
              </div>
            )}
          </section>
        </div>
        {user && <aside aria-label="Your day" className="hidden lg:block"><div className="sticky top-20"><DaySummary date={diaryDate} /></div></aside>}
      </div>

      <FoodFilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} cuisine={cuisine} category={category} sort={sort} categories={categories.data} count={data?.pagination.total}
        onChange={setParam} onClear={() => { setParams((prev) => { const next = new URLSearchParams(); if (prev.get('diet')) next.set('diet', prev.get('diet')); if (prev.get('meal')) next.set('meal', prev.get('meal')); if (prev.get('date')) next.set('date', prev.get('date')); return next; }, { replace: true }); setSearch(''); }} />
      {user && <QuickAddSheet food={sheetFood} mealType={activeMeal} onMealChange={setActiveMeal} date={diaryDate} onClose={() => setSheetFood(null)} />}
      {user && <MealTray mealType={activeMeal} date={diaryDate} />}
    </div>
  );
}
