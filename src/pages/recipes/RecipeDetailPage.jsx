import { Clock, Users } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { DIET_LABELS, cuisineLabel } from '../../constants/foodOptions.js';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { addPlanItem, listPlans } from '../../services/mealPlanService.js';
import { getRecipe } from '../../services/recipeService.js';
import { addDays, formatDayLabel, isDateKey, localDateKey } from '../../utils/dates.js';
import { formatAmount, formatMinutes } from '../../utils/format.js';

const TILES = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'proteinG', label: 'Protein', unit: 'g' },
  { key: 'carbsG', label: 'Carbs', unit: 'g' },
  { key: 'fatG', label: 'Fat', unit: 'g' },
  { key: 'fiberG', label: 'Fibre', unit: 'g' },
];

function AddToPlan({ recipe }) {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const plans = useAsync(() => (user ? listPlans({ limit: 50 }) : Promise.resolve(null)), [user?.id]);
  const [planId, setPlanId] = useState(params.get('plan') ?? '');
  const [date, setDate] = useState(params.get('date') ?? '');
  const [mealType, setMealType] = useState(MEAL_ORDER.includes(params.get('meal')) ? params.get('meal') : recipe.mealTypes[0]);
  const [servings, setServings] = useState('1');
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState(null);

  if (!user) {
    return (
      <Card as="section">
        <p className="text-sm text-muted">
          <Link to="/login" className="font-medium text-brand-700 underline underline-offset-2">Sign in</Link> or{' '}
          <Link to="/register" className="font-medium text-brand-700 underline underline-offset-2">create an account</Link> to add this recipe to a meal plan.
        </p>
      </Card>
    );
  }

  const list = plans.data?.items ?? [];
  const plan = list.find((p) => p.id === (planId || list[0]?.id));
  const dates = plan ? Array.from({ length: 7 }, (_, i) => addDays(plan.startDate, i)) : [];
  const chosenDate = dates.includes(date) ? date : dates.includes(localDateKey()) ? localDateKey() : dates[0];
  const count = Number(servings);
  const valid = plan && chosenDate && servings !== '' && count >= 0.25 && count <= 50;

  async function add() {
    setSaving(true);
    try {
      await addPlanItem(plan.id, { date: chosenDate, mealType, recipeId: recipe.id, servings: count });
      setAdded({ planId: plan.id, name: plan.name });
      toast.success(`Added to ${plan.name}`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="plan-title">
      <h2 id="plan-title" className="text-xl font-medium text-ink">Add to a meal plan</h2>
      {plans.loading && !plans.data && <Skeleton className="mt-3 h-20 w-full" />}
      {plans.error && <p className="mt-3 text-sm text-danger">Could not load your plans. <button type="button" className="font-medium underline" onClick={plans.reload}>Try again</button></p>}
      {plans.data && list.length === 0 && (
        <p className="mt-3 text-sm text-muted">You have no meal plans yet. <Link to="/meal-plans" className="font-medium text-brand-700 underline underline-offset-2">Create one</Link> first.</p>
      )}
      {plan && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select label="Plan" value={plan.id} onChange={(e) => setPlanId(e.target.value)} options={list.map((p) => ({ value: p.id, label: p.name }))} />
            <Select label="Day" value={chosenDate} onChange={(e) => setDate(e.target.value)} options={dates.map((d) => ({ value: d, label: formatDayLabel(d) }))} />
            <Select label="Meal" value={mealType} onChange={(e) => setMealType(e.target.value)} options={MEAL_ORDER.map((m) => ({ value: m, label: MEAL_LABELS[m] }))} />
            <Input label="Servings you will eat" type="number" step="any" inputMode="decimal" value={servings} onChange={(e) => setServings(e.target.value)}
              error={servings !== '' && !(count >= 0.25 && count <= 50) ? 'Enter 0.25 to 50' : ''} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={add} loading={saving} disabled={!valid}>Add to plan</Button>
            {added && <Link to={`/meal-plans/${added.planId}`} className="text-sm font-medium text-brand-700 underline underline-offset-2">Added. View {added.name}</Link>}
          </div>
        </div>
      )}
    </Card>
  );
}

export default function RecipeDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [servingsText, setServingsText] = useState(null); // null until the user changes it
  const typed = servingsText === null ? undefined : Number(servingsText);
  const validTyped = typed !== undefined && servingsText !== '' && typed >= 0.25 && typed <= 100 ? typed : undefined;
  const wanted = useDebounced(validTyped, 300);

  const { data: recipe, error, loading, reload } = useAsync(() => getRecipe(id, wanted), [id, wanted]);
  const carry = new URLSearchParams();
  for (const key of ['plan', 'date', 'meal']) if (searchParams.get(key)) carry.set(key, searchParams.get(key));
  const backTo = carry.toString() ? `/recipes?${carry}` : '/recipes';
  const notFound = error && (error.status === 404 || error.status === 422);

  return (
    <div className="mx-auto max-w-3xl">
      <Link to={backTo} className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to recipes</Link>

      {loading && !recipe && <div className="mt-6 space-y-4" role="status" aria-label="Loading recipe"><Skeleton className="h-8 w-60" /><Skeleton className="h-48 w-full" /></div>}
      {error && (
        <Card className="mt-6">
          <EmptyState title={notFound ? 'Recipe not found' : 'Could not load this recipe'} description={notFound ? 'It may have been removed.' : error.message}>
            {!notFound && <Button onClick={reload}>Try again</Button>}
          </EmptyState>
        </Card>
      )}

      {recipe && (
        <div className="mt-4 space-y-6">
          <div>
            <Thumb src={recipe.image} kind="recipes" slug={recipe.slug} width={1200} ratio="aspect-[16/9]" eager className="mb-5 max-h-80 w-full rounded-xl" />
            <p className="text-xs text-muted">{recipe.mealTypes.map((m) => MEAL_LABELS[m]).join(' · ')} · {cuisineLabel(recipe.cuisine)}</p>
            <h1 className="mt-1 text-2xl font-medium text-ink">{recipe.name}</h1>
            {recipe.description && <p className="mt-3 text-sm text-ink">{recipe.description}</p>}
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" aria-hidden="true" />Prep {formatMinutes(recipe.prepMinutes)} · Cook {formatMinutes(recipe.cookMinutes)}</span>
              <span className="inline-flex items-center gap-1"><Users className="h-4 w-4" aria-hidden="true" />Makes {recipe.servings}</span>
            </p>
            {recipe.dietTags.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Suits these diets">
                {recipe.dietTags.map((tag) => <li key={tag} className="rounded bg-brand-100 px-2 py-0.5 text-xs text-brand-800">{DIET_LABELS[tag] ?? tag}</li>)}
              </ul>
            )}
          </div>

          {recipe.isSample && (
            <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
              This is a sample recipe. It is built on unverified sample food data, so treat the nutrition numbers as approximate.
            </p>
          )}

          <Card as="section" aria-labelledby="nutrition-title">
            <h2 id="nutrition-title" className="text-xl font-medium text-ink">Nutrition per serving</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {TILES.filter(({ key }) => recipe.nutritionPerServing[key] !== undefined).map(({ key, label, unit }) => (
                <div key={key} className="rounded-xl bg-cream px-3 py-3">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="mt-0.5 text-lg font-bold text-ink">{recipe.nutritionPerServing[key]} <span className="text-xs font-medium text-muted">{unit}</span></dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted">
              Calculated from the foods in this recipe. Estimates only.
              {!recipe.fiberKnown && ' Fibre is not shown because it is unknown for at least one ingredient.'}
            </p>
          </Card>

          <Card as="section" aria-labelledby="ingredients-title">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="ingredients-title" className="text-xl font-medium text-ink">Ingredients</h2>
              <div className="w-36">
                <Input label="Servings" type="number" step="any" inputMode="decimal"
                  value={servingsText ?? String(recipe.selectedServings)} onChange={(e) => setServingsText(e.target.value)}
                  error={servingsText !== null && validTyped === undefined ? 'Enter 0.25 to 100' : ''} />
              </div>
            </div>
            <ul className="mt-4 divide-y divide-line">
              {recipe.ingredients.map((ingredient) => (
                <li key={ingredient.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                  <span className="text-ink">{ingredient.name}{ingredient.note && <span className="text-muted">, {ingredient.note}</span>}</span>
                  <span className="shrink-0 font-medium text-ink">{formatAmount(ingredient.quantity, ingredient.baseUnit)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">
              Amounts are for {recipe.selectedServings} {recipe.selectedServings === 1 ? 'serving' : 'servings'} (about {recipe.nutritionTotal.calories.toLocaleString()} kcal in total).
            </p>
          </Card>

          <Card as="section" aria-labelledby="steps-title">
            <h2 id="steps-title" className="text-xl font-medium text-ink">Method</h2>
            <ol className="mt-3 space-y-3">
              {recipe.steps.map((step, index) => (
                <li key={index} className="flex gap-3 text-sm text-ink">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800" aria-hidden="true">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </Card>

          <AddToPlan recipe={recipe} />
          <p className="text-xs text-muted">Diet tags are a guide only. If you have an allergy or medical condition, check ingredient labels and ask your doctor or dietitian.</p>
        </div>
      )}
    </div>
  );
}
