import { Plus, Search, SearchX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { CUISINE_FILTERS, SORT_OPTIONS } from '../../constants/foodOptions.js';
import { MEAL_LABELS, MEAL_ORDER, guessMeal } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { listFoodCategories, listFoods } from '../../services/foodService.js';
import { localDateKey, isDateKey, formatDayLabel } from '../../utils/dates.js';
import { defaultPortion, logFood, portionLabel, previewNutrition } from '../../utils/logFood.jsx';
import { MealPicker } from '../../components/food/MealPicker.jsx';
import DaySummary, { DayLine } from '../../components/food/DaySummary.jsx';
import { foodCategoryImage } from '../../constants/uiImages.js';
import MealTray from '../../components/food/MealTray.jsx';
import QuickAddSheet from '../../components/food/QuickAddSheet.jsx';
import RecentFoods from '../../components/food/RecentFoods.jsx';

// The category's slug, from the API or worked out from its name the same way the server does (so "Grains & Breads"
// becomes grains-breads). Used to pick the category photograph.
const categorySlug = (category) => category?.slug ?? String(category?.name ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// One tile in the category strip: a photograph with the name under it. Categories with no matching photograph show
// their name on a plain panel instead of a wrong picture.
function CategoryTile({ category, active, onPick }) {
  const photo = foodCategoryImage(category.slug);
  return (
    <button type="button" aria-pressed={active} onClick={() => onPick(category.slug)} className="group w-24 shrink-0 text-left sm:w-28">
      <span className={`block aspect-[4/3] overflow-hidden rounded-lg bg-brand-100 ring-2 ring-offset-2 ring-offset-cream transition-shadow ${active ? 'ring-brand-700' : 'ring-transparent group-hover:ring-brand-200'}`}>
        {photo
          ? <img src={photo} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          : <span className="flex h-full items-center justify-center px-2 text-center text-xs font-medium text-brand-900">{category.slug ? category.name : 'All'}</span>}
      </span>
      <span className={`mt-1.5 block truncate text-xs ${active ? 'font-semibold text-ink' : 'text-muted'}`}>{category.slug ? category.name : 'All foods'}{category.foodCount !== undefined && <span className="text-muted"> {category.foodCount}</span>}</span>
    </button>
  );
}

// Signed in: tap the card to choose the amount (a sheet opens over the list), or tap + to add one serving straight away
// (you can undo it from the message that appears). Signed out: the card opens the food's page.
function FoodCard({ food, carry, signedIn, adding, onOpen, onQuickAdd }) {
  const n = food.nutrition;
  const portion = defaultPortion(food);
  const body = (
    <>
      <Thumb src={food.image} kind="foods" slug={food.slug} fallback={foodCategoryImage(categorySlug(food.category))} />
      <div className="p-3 pr-16 sm:p-4 sm:pr-16">
        <p className="text-xs text-muted">{food.category?.name} · <span className="capitalize">{food.cuisine}</span></p>
        <h2 className="mt-1 text-base font-semibold text-ink">{food.name}</h2>
        {food.servings.length > 0 && <p className="mt-2 text-sm text-ink">{portionLabel(food, portion)} <span className="text-xs text-muted">· {previewNutrition(food, portion).calories} kcal</span></p>}
        <p className={`${food.servings.length > 0 ? 'mt-0.5 text-xs text-muted' : 'mt-2 text-sm text-ink'}`}>{n.calories} kcal <span className="text-xs text-muted">per 100 {food.baseUnit}</span></p>
        <p className="mt-1 text-xs text-muted">Protein {n.proteinG} g · Carbs {n.carbsG} g · Fat {n.fatG} g</p>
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
        <button type="button" onClick={() => onQuickAdd(food)} disabled={adding} aria-label={`Add ${portionLabel(food, portion)} of ${food.name}`}
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand-700 text-white shadow-lift transition-[transform,background-color] hover:bg-brand-800 active:scale-90 disabled:opacity-60">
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
  const mine = params.get('mine') === '1';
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

  // "Match my diet" uses the preferences from the profile (non-vegetarian needs no filter).
  const myDiets = (user?.profile?.dietaryPreferences ?? []).filter((d) => d !== 'non_vegetarian');
  const diet = mine && myDiets.length > 0 ? myDiets.join(',') : '';

  const categories = useAsync(listFoodCategories, []);
  const { data, error, loading, reload } = useAsync(
    () => listFoods({ q: q || undefined, category: category || undefined, cuisine: cuisine || undefined, diet: diet || undefined, sort, page, limit: 12 }),
    [q, category, cuisine, diet, sort, page]
  );

  const hasFilters = Boolean(q || category || cuisine || mine);
  const showSampleNote = data?.items.some((f) => f.dataSource?.kind === 'sample' || !f.verified);

  function clearFilters() {
    setSearch('');
    setParams({}, { replace: true });
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow={user ? 'Nutrition' : 'Food database'} title={user ? 'Log your meals' : 'Foods'} description={user ? 'Tap + to add one serving. Tap a food to choose the amount.' : 'Search the food database. Values are per 100 g or 100 ml unless stated.'} />
      <div className={user ? 'grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]' : ''}>
      <div className="min-w-0">
      {user && (
        <section aria-label="Where to add" className="rounded-xl border border-brand-200 bg-brand-50 p-3 sm:p-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-brand-900">Adding to {MEAL_LABELS[activeMeal].toLowerCase()}, {formatDayLabel(diaryDate).toLowerCase()}</p>
            <Link to={`/diary?date=${diaryDate}`} className="text-sm font-medium text-brand-800 underline underline-offset-2">Open diary</Link>
          </div>
          <MealPicker value={activeMeal} onChange={setActiveMeal} className="mt-2.5" />
          <DayLine date={diaryDate} />
        </section>
      )}
      {user && !q && !category && !cuisine && !mine && <RecentFoods mealType={activeMeal} date={diaryDate} className="mt-5" />}

      <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-[1fr_12rem]">
        <div>
          <label htmlFor="food-search" className="sr-only">Search foods</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input id="food-search" ref={searchRef} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search for food, for example roti, paneer or banana"
              className="w-full rounded-full border border-line bg-card py-3 pl-11 pr-4 text-sm" />
          </div>
        </div>
        <Select label="Sort by" value={sort} onChange={(e) => setParam('sort', e.target.value === 'name' ? '' : e.target.value)} options={SORT_OPTIONS} className="[&>label]:sr-only" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Cuisine">
        {CUISINE_FILTERS.map(({ value, label }) => {
          const active = cuisine === value;
          return (
            <button key={value || 'all'} type="button" aria-pressed={active} onClick={() => setParam('cuisine', value)}
              className={`min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors ${active ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-card text-ink hover:bg-brand-50'}`}>{label}</button>
          );
        })}
      </div>

      <div className="mt-5" role="group" aria-label="Categories">
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 py-1.5 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-1">
          {[{ id: '', slug: '', name: 'All' }, ...(categories.data ?? [])].map((c) => (
            <CategoryTile key={c.id || 'all'} category={c} active={category === c.slug} onPick={(slug) => setParam('category', slug)} />
          ))}
        </div>
        {categories.error && <p className="mt-2 text-xs text-danger">Could not load categories.</p>}
      </div>

      {user && myDiets.length > 0 && (
        <label className="mt-4 flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={mine} onChange={(e) => setParam('mine', e.target.checked ? '1' : '')} className="h-4 w-4 rounded border-line accent-brand-700" />
          Only show foods that match my diet ({myDiets.map((d) => d.replace('_', ' ')).join(', ')})
        </label>
      )}

      {showSampleNote && (
        <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Some values here are approximate sample data and have not been verified. Check food labels for exact figures.
        </p>
      )}

      <section aria-label="Results" aria-live="polite" className="mt-6">
        {loading && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3" role="status" aria-label="Loading foods">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-32" />)}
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
          <>
            <p className="mb-3 text-sm text-muted">{data.pagination.total} {data.pagination.total === 1 ? 'food' : 'foods'}</p>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
              {data.items.map((food) => <FoodCard key={food.id} food={food} carry={carry} signedIn={Boolean(user)} adding={addingId === food.id} onOpen={setSheetFood} onQuickAdd={quickAdd} />)}
            </ul>
            <Pagination page={page} totalPages={data.pagination.totalPages} onChange={(p) => setParam('page', p > 1 ? String(p) : '')} />
          </>
        )}
      </section>
      </div>
      {user && <aside aria-label="Your day" className="hidden lg:block"><div className="sticky top-6"><DaySummary date={diaryDate} /></div></aside>}
      </div>

      {user && <QuickAddSheet food={sheetFood} mealType={activeMeal} onMealChange={setActiveMeal} date={diaryDate} onClose={() => setSheetFood(null)} />}
      {user && <MealTray mealType={activeMeal} date={diaryDate} />}
    </div>
  );
}
