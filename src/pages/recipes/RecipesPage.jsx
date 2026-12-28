import { Clock, Plus, Search, SearchX, SlidersHorizontal, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import FilterSheet, { sheetChip } from '../../components/ui/FilterSheet.jsx';
import TabRow from '../../components/ui/TabRow.jsx';
import { RECIPE_CUISINE_FILTERS, cuisineLabel } from '../../constants/foodOptions.js';
import { DIET_CHIPS, dietQuery, resolveDiet } from '../../utils/diet.js';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { addPlanItem } from '../../services/mealPlanService.js';
import { listRecipes } from '../../services/recipeService.js';
import { formatMinutes } from '../../utils/format.js';

// `slot` is set when the list was opened from a meal plan slot (plan, day and meal are known): then + adds one serving
// of the recipe to that slot right away.
// Labels worked out from the recipe's own per-serving numbers, so they are never a claim the data does not support.
function recipeBadges(recipe) {
  const n = recipe.nutritionPerServing;
  const badges = [];
  if (n.proteinG >= 20) badges.push('20 g+ protein');
  if (n.calories <= 400) badges.push('Under 400 kcal');
  if (recipe.totalMinutes <= 20) badges.push('20 min or less');
  return badges;
}

function RecipeCard({ recipe, carry, slot, adding, onQuickAdd }) {
  const n = recipe.nutritionPerServing;
  const badges = recipeBadges(recipe);
  return (
    <Card as="li" className="relative animate-rise list-none overflow-hidden p-0">
      <Link to={`/recipes/${recipe.id}${carry}`} className="group block transition-colors hover:bg-brand-50">
        <Thumb src={recipe.image} kind="recipes" slug={recipe.slug} />
        <div className={`p-3 sm:p-4 ${slot ? 'pr-16 sm:pr-16' : ''}`}>
        <p className="text-xs text-muted">{recipe.mealTypes.map((m) => MEAL_LABELS[m]).join(' · ')} · {cuisineLabel(recipe.cuisine)}</p>
        <h2 className="mt-1 font-display text-xl font-normal leading-snug text-ink">{recipe.name}</h2>
        {recipe.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{recipe.description}</p>}
        {badges.length > 0 && <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Highlights">{badges.map((b) => <li key={b} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-800">{b}</li>)}</ul>}
        <p className="mt-3 flex items-center gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{formatMinutes(recipe.totalMinutes)}</span>
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden="true" />{recipe.servings} {recipe.servings === 1 ? 'serving' : 'servings'}</span>
        </p>
        <p className="mt-2 text-sm text-ink">{n.calories} kcal <span className="text-xs text-muted">per serving</span></p>
        <p className="mt-1 text-xs text-muted">Protein {n.proteinG} g · Carbs {n.carbsG} g · Fat {n.fatG} g</p>
      </div>
      </Link>
      {slot && (
        <button type="button" onClick={() => onQuickAdd(recipe)} disabled={adding} aria-label={`Add one serving of ${recipe.name} to your plan`}
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand-700 text-white shadow-lift transition-[transform,background-color] hover:bg-brand-800 active:scale-90 disabled:opacity-60">
          <Plus className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </Card>
  );
}

export default function RecipesPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const mealType = MEAL_ORDER.includes(params.get('mealType')) ? params.get('mealType') : '';
  const cuisine = params.get('cuisine') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  // When opened from a meal plan ("Add recipe"), remember where the recipe should go.
  const planId = params.get('plan') ?? '';
  const carryParams = new URLSearchParams();
  for (const key of ['plan', 'date', 'meal']) if (planId && params.get(key)) carryParams.set(key, params.get(key));
  const carry = carryParams.toString() ? `?${carryParams}` : '';

  function setParam(key, value) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    }, { replace: key === 'q' });
  }

  const [search, setSearch] = useState(q);
  const debounced = useDebounced(search.trim(), 300);
  useEffect(() => {
    if (debounced !== q) setParam('q', debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  // Opens on the saved diet from the profile (if any); the Veg / Non-veg / Egg / Vegan chips change it.
  const dietParam = params.get('diet') ?? '';
  const resolved = resolveDiet(user, dietParam);
  const diet = dietQuery(user, resolved);
  const chooseDiet = (v) => setParam('diet', v || (resolved.fromProfile || dietParam ? 'all' : ''));

  const slot = Boolean(user && planId && params.get('date') && MEAL_ORDER.includes(params.get('meal')));
  const [addingId, setAddingId] = useState('');
  async function quickAdd(recipe) {
    setAddingId(recipe.id);
    try {
      await addPlanItem(planId, { date: params.get('date'), mealType: params.get('meal'), recipeId: recipe.id, servings: 1 });
      toast.success(`${recipe.name} added to ${MEAL_LABELS[params.get('meal')].toLowerCase()}`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setAddingId('');
    }
  }

  const { data, error, loading, reload } = useAsync(
    () => listRecipes({ q: q || undefined, mealType: mealType || undefined, cuisine: cuisine || undefined, diet: diet || undefined, page, limit: 12 }),
    [q, mealType, cuisine, diet, page]
  );
  const hasFilters = Boolean(q || mealType || cuisine || dietParam);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const moreActive = [cuisine, dietParam].filter(Boolean).length;

  function clearFilters() {
    setSearch('');
    setParams(Object.fromEntries(carryParams), { replace: true });
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader tone="compact" title="Recipes" description="Nutrition is calculated from the foods in each recipe, per serving." />
      {planId && user && (
        <p className="mt-3 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          {slot ? 'Tap + to add one serving to your plan, or open a recipe to change the servings.' : 'Choose a recipe to add to your plan.'} <Link to={`/meal-plans/${planId}`} className="font-medium underline">Back to plan</Link>
        </p>
      )}

      <div className="flex gap-2">
        <div className="relative flex-1">
          <label htmlFor="recipe-search" className="sr-only">Search recipes</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="recipe-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search recipes, for example paneer or poha"
            className="w-full rounded-full border border-line bg-card py-3 pl-11 pr-4 text-sm" />
        </div>
        <button type="button" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog"
          className="flex min-h-[46px] shrink-0 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-medium text-ink transition-colors hover:bg-brand-50">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /><span>Filters</span>
          {moreActive > 0 && <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-800 px-1 text-xs font-semibold text-cream">{moreActive}</span>}
        </button>
      </div>

      <TabRow label="Meal" className="mt-3" value={mealType} onChange={(v) => setParam('mealType', v)} options={[{ value: '', label: 'All meals' }, ...MEAL_ORDER.map((m) => ({ value: m, label: MEAL_LABELS[m] }))]} />
      {resolved.fromProfile && <p className="mt-2 text-xs text-muted">Showing recipes that fit your diet. <button type="button" onClick={() => setFiltersOpen(true)} className="font-medium text-brand-700 underline underline-offset-2">Change</button></p>}

      <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} count={data?.pagination.total} noun="recipes"
        onClear={() => { setSearch(''); setParams(Object.fromEntries(carryParams), { replace: true }); }}>
        <fieldset className="mt-4">
          <legend className="text-sm font-medium text-ink">Diet</legend>
          <div className="mt-2 flex flex-wrap gap-2">{DIET_CHIPS.map(({ value, label }) => <button key={value || 'all'} type="button" aria-pressed={resolved.diet === value} onClick={() => chooseDiet(value)} className={sheetChip(resolved.diet === value)}>{label}</button>)}</div>
        </fieldset>
        <fieldset className="mt-5">
          <legend className="text-sm font-medium text-ink">Cuisine</legend>
          <div className="mt-2 flex flex-wrap gap-2">{RECIPE_CUISINE_FILTERS.map(({ value, label }) => <button key={value || 'all'} type="button" aria-pressed={cuisine === value} onClick={() => setParam('cuisine', value)} className={sheetChip(cuisine === value)}>{label}</button>)}</div>
        </fieldset>
      </FilterSheet>

      {data?.items.some((r) => r.isSample) && (
        <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
          Some recipes here are samples built on unverified food data, so their nutrition is approximate.
        </p>
      )}

      <section aria-label="Results" aria-live="polite" className="mt-6">
        {loading && !data && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3" role="status" aria-label="Loading recipes">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-44" />)}
          </div>
        )}
        {error && <Card><EmptyState title="Could not load recipes" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
        {data && data.items.length === 0 && (
          <Card>
            <EmptyState icon={SearchX} title="No recipes found" description={hasFilters ? 'Try a different search or clear the filters.' : 'There are no published recipes yet.'}>
              {hasFilters && <Button onClick={clearFilters}>Clear filters</Button>}
            </EmptyState>
          </Card>
        )}
        {data && data.items.length > 0 && (
          <>
            <p className="mb-3 text-sm text-muted">{data.pagination.total} {data.pagination.total === 1 ? 'recipe' : 'recipes'}</p>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">{data.items.map((r) => <RecipeCard key={r.id} recipe={r} carry={carry} slot={slot} adding={addingId === r.id} onQuickAdd={quickAdd} />)}</ul>
            <Pagination page={page} totalPages={data.pagination.totalPages} onChange={(p) => setParam('page', p > 1 ? String(p) : '')} />
          </>
        )}
      </section>
    </div>
  );
}
