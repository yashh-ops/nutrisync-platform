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
import { MEAL_LABELS, MEAL_ORDER, guessMeal } from '../../constants/meals.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { bumpFoodLog } from '../../hooks/useFoodLog.js';
import { MealPicker } from '../../components/food/MealPicker.jsx';
import { fetchFoodNutrition, getFood } from '../../services/foodService.js';
import { addEntry } from '../../services/mealService.js';
import { formatDayLabel, isDateKey, localDateKey } from '../../utils/dates.js';
import { useImageUrl } from '../../utils/images.js';

const TILES = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'proteinG', label: 'Protein', unit: 'g' },
  { key: 'carbsG', label: 'Carbs', unit: 'g' },
  { key: 'fatG', label: 'Fat', unit: 'g' },
  { key: 'fiberG', label: 'Fibre', unit: 'g' },
];

function Tiles({ values }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {TILES.filter(({ key }) => values[key] !== undefined && values[key] !== null).map(({ key, label, unit }) => (
        <div key={key} className="rounded-xl bg-cream px-3 py-3">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="mt-0.5 text-lg font-bold text-ink">{values[key]} <span className="text-xs font-medium text-muted">{unit}</span></dd>
        </div>
      ))}
    </dl>
  );
}

function SourceNote({ food }) {
  const { kind, notes } = food.dataSource ?? {};
  if (food.verified) return <p className="text-sm text-muted">Values checked against: {notes}</p>;
  if (kind === 'sample') return <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">These are approximate sample values and have not been verified. Check the product label for exact figures.</p>;
  return <p className="text-sm text-muted">{notes ? `Source: ${notes}. ` : ''}These values have not been independently verified.</p>;
}

// Adds exactly what the calculator shows (same serving or amount) to the diary. The meal is four buttons, the day is
// today unless you change it, and the bar sticks to the bottom of the screen so "Add" is always one tap away.
function AddToDiary({ food, query }) {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const meal = MEAL_ORDER.includes(params.get('meal')) ? params.get('meal') : guessMeal();
  const [mealType, setMealType] = useState(meal);
  const [date, setDate] = useState(isDateKey(params.get('date')) ? params.get('date') : localDateKey());
  const [changingDay, setChangingDay] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addedTo, setAddedTo] = useState(null); // { date, mealType }

  if (!user) {
    return (
      <p className="mt-5 border-t border-line pt-4 text-sm text-muted">
        <Link to="/login" className="font-medium text-brand-700 underline underline-offset-2">Sign in</Link> or{' '}
        <Link to="/register" className="font-medium text-brand-700 underline underline-offset-2">create an account</Link> to add this to your food diary.
      </p>
    );
  }

  async function add() {
    setSaving(true);
    try {
      await addEntry({ date, mealType, foodId: food.id, ...query });
      bumpFoodLog();
      setAddedTo({ date, mealType });
      toast.success(`Added to ${MEAL_LABELS[mealType].toLowerCase()}`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="sticky bottom-[4.75rem] z-10 -mx-5 mt-5 border-t border-line bg-card/95 px-5 pb-3 pt-3 backdrop-blur md:static md:mx-0 md:bg-transparent md:px-0 md:pb-0 md:backdrop-blur-none">
      <MealPicker value={mealType} onChange={setMealType} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button onClick={add} loading={saving} disabled={!query || !isDateKey(date)} className="flex-1 sm:flex-none">
          Add to {MEAL_LABELS[mealType].toLowerCase()}
        </Button>
        <button type="button" onClick={() => setChangingDay((v) => !v)} aria-expanded={changingDay} className="text-sm font-medium text-brand-700 underline underline-offset-2">
          {formatDayLabel(date)}{changingDay ? '' : ' (change)'}
        </button>
      </div>
      {changingDay && <Input label="Day" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-3 max-w-[12rem]" />}
      {addedTo && (
        <p className="mt-3 text-sm" role="status">
          Added. <Link to={`/diary?date=${addedTo.date}`} className="font-medium text-brand-700 underline underline-offset-2">View {MEAL_LABELS[addedTo.mealType].toLowerCase()} in your diary</Link>
          {' · '}<Link to={`/foods?meal=${addedTo.mealType}&date=${addedTo.date}&focus=1`} className="font-medium text-brand-700 underline underline-offset-2">Add another food</Link>
        </p>
      )}
    </div>
  );
}

// The server does the maths (GET /foods/:id/nutrition), so this screen can never disagree with other screens.
function Calculator({ food }) {
  const hasServings = food.servings.length > 0;
  const [mode, setMode] = useState(hasServings ? 'serving' : 'amount');
  const [servingId, setServingId] = useState(food.servings[0]?.id ?? '');
  const [count, setCount] = useState('1');
  const [amount, setAmount] = useState('100');

  let query = null;
  let problem = '';
  if (mode === 'serving') {
    const c = Number(count);
    if (count !== '' && c >= 0.25 && c <= 50) query = { servingId, count: c };
    else problem = 'Enter between 0.25 and 50 servings.';
  } else {
    const a = Number(amount);
    if (amount !== '' && a >= 0.1 && a <= 5000) query = { quantity: a };
    else problem = `Enter an amount between 0.1 and 5000 ${food.baseUnit}.`;
  }

  const key = useDebounced(query ? JSON.stringify(query) : '', 300);
  const { data, error, loading, reload } = useAsync(() => (key ? fetchFoodNutrition(food.id, JSON.parse(key)) : Promise.resolve(null)), [food.id, key]);

  return (
    <Card as="section" aria-labelledby="calc-title">
      <h2 id="calc-title" className="text-xl font-medium text-ink">How much are you having?</h2>

      {hasServings && (
        <div className="mt-3 flex gap-4" role="radiogroup" aria-label="Measure by">
          {[['serving', 'By serving'], ['amount', `By amount (${food.baseUnit})`]].map(([value, label]) => (
            <label key={value} className="flex items-center gap-2 text-sm">
              <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="accent-brand-700" />
              {label}
            </label>
          ))}
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {mode === 'serving' ? (
          <>
            <Select label="Serving size" value={servingId} onChange={(e) => setServingId(e.target.value)}
              options={food.servings.map((s) => ({ value: s.id, label: `${s.label} (${s.amount} ${food.baseUnit})` }))} />
            <Input label="Number of servings" type="number" step="any" inputMode="decimal" value={count} onChange={(e) => setCount(e.target.value)} error={problem} />
          </>
        ) : (
          <Input label={`Amount (${food.baseUnit})`} type="number" step="any" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} error={problem} />
        )}
      </div>

      <div className="mt-5" aria-live="polite">
        {query && loading && <div role="status" aria-label="Calculating"><Skeleton className="h-16 w-full" /></div>}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error.message} <button type="button" onClick={reload} className="font-medium underline">Try again</button>
          </p>
        )}
        {query && data && !loading && (
          <>
            <p className="mb-2 text-sm text-muted">
              For {data.nutrition.quantity} {data.nutrition.unit}
              {data.serving && ` (${data.serving.count} × ${data.serving.label})`}
            </p>
            <Tiles values={data.nutrition} />
          </>
        )}
      </div>

      <AddToDiary food={food} query={query} />
    </Card>
  );
}

export default function FoodDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { data: food, error, loading, reload } = useAsync(() => getFood(id), [id]);
  const picture = useImageUrl({ src: food?.image, kind: 'foods', slug: food?.slug }); // decides whether the page has a picture column
  const carry = new URLSearchParams();
  for (const key of ['meal', 'date']) if (searchParams.get(key)) carry.set(key, searchParams.get(key));
  const backTo = carry.toString() ? `/foods?${carry}` : '/foods';

  return (
    <div className="mx-auto max-w-4xl">
      <Link to={backTo} className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to foods</Link>

      {loading && <div className="mt-6 space-y-4" role="status" aria-label="Loading food"><Skeleton className="h-8 w-60" /><Skeleton className="h-40 w-full" /></div>}
      {error && (
        <Card className="mt-6">
          <EmptyState title={error.status === 404 || error.status === 422 ? 'Food not found' : 'Could not load this food'} description={error.status === 404 || error.status === 422 ? 'It may have been removed.' : error.message}>
            {error.status !== 404 && error.status !== 422 && <Button onClick={reload}>Try again</Button>}
          </EmptyState>
        </Card>
      )}

      {food && (
        <div className="mt-4 space-y-6">
          <div className={`grid grid-cols-1 gap-6 ${picture.url ? 'md:grid-cols-2 md:items-center' : ''}`}>
            <Thumb src={food.image} kind="foods" slug={food.slug} width={1000} eager className="w-full rounded-2xl" />
            <div>
            <p className="font-mono text-xs text-muted">{food.category?.name} · {cuisineLabel(food.cuisine)}</p>
            <h1 className="mt-1 text-4xl leading-[1.1] text-ink sm:text-5xl">{food.name}</h1>
            {food.aliases.length > 0 && <p className="mt-1 text-sm text-muted">Also called: {food.aliases.join(', ')}</p>}
            {food.description && <p className="mt-3 text-sm text-ink">{food.description}</p>}
            {food.dietTags.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Suits these diets">
                {food.dietTags.map((tag) => <li key={tag} className="rounded bg-brand-100 px-2 py-0.5 text-xs text-brand-800">{DIET_LABELS[tag] ?? tag}</li>)}
              </ul>
            )}
            </div>
          </div>

          <Card as="section" aria-labelledby="per100-title">
            <h2 id="per100-title" className="text-base font-semibold text-ink">Per 100 {food.baseUnit}</h2>
            <div className="mt-3"><Tiles values={food.nutrition} /></div>
            {(food.nutrition.sugarG !== undefined || food.nutrition.saturatedFatG !== undefined || food.nutrition.sodiumMg !== undefined) && (
              <p className="mt-3 text-sm text-muted">
                {[
                  food.nutrition.sugarG !== undefined && `Sugar ${food.nutrition.sugarG} g`,
                  food.nutrition.saturatedFatG !== undefined && `Saturated fat ${food.nutrition.saturatedFatG} g`,
                  food.nutrition.sodiumMg !== undefined && `Sodium ${food.nutrition.sodiumMg} mg`,
                ].filter(Boolean).join(' · ')}
              </p>
            )}
          </Card>

          <Calculator food={food} />
          <SourceNote food={food} />
          <p className="text-xs text-muted">Diet tags are a guide only. If you have an allergy or medical condition, check the product label and ask your doctor or dietitian.</p>
        </div>
      )}
    </div>
  );
}
