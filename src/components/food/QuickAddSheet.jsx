import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button.jsx';
import { Thumb } from '../ui/Thumb.jsx';
import { MEAL_LABELS } from '../../constants/meals.js';
import { defaultPortion, logFood, portionLabel, previewNutrition } from '../../utils/logFood.jsx';
import { MealPicker } from './MealPicker.jsx';

const RANGE = { serving: [0.25, 50], amount: [0.1, 10000] };

// Stepper: minus, a number you can also type, plus.
function Stepper({ value, onChange, step, label, unit }) {
  const n = Number(value);
  const bump = (direction) => {
    const next = Math.round(((Number.isFinite(n) ? n : 0) + direction * step) * 100) / 100;
    onChange(String(Math.max(step === 0.5 ? 0.5 : step, next)));
  };
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" onClick={() => bump(-1)} aria-label="Less" className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-card text-ink active:scale-90 hover:bg-brand-50"><Minus className="h-4 w-4" aria-hidden="true" /></button>
      <div className="flex min-w-0 flex-1 items-center rounded-lg border border-line bg-card px-3">
        <input type="number" step="any" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}
          className="h-11 w-full min-w-0 bg-transparent text-center text-lg font-semibold text-ink focus:outline-none" />
        {unit && <span className="shrink-0 pl-1 text-sm text-muted">{unit}</span>}
      </div>
      <button type="button" onClick={() => bump(1)} aria-label="More" className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-card text-ink active:scale-90 hover:bg-brand-50"><Plus className="h-4 w-4" aria-hidden="true" /></button>
    </div>
  );
}

// Bottom sheet on phones, centred dialog on larger screens. Pick the portion and the meal, see the numbers change as
// you go, and add. Nothing else on the screen moves: the food list stays right where it was.
export default function QuickAddSheet({ food, mealType, onMealChange, date, onClose }) {
  const ref = useRef(null);
  const titleId = useId();
  const [mode, setMode] = useState('serving'); // 'serving' | 'amount'
  const [servingId, setServingId] = useState('');
  const [count, setCount] = useState('1');
  const [amount, setAmount] = useState('100');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (food) {
      const start = defaultPortion(food);
      setMode(start.servingId ? 'serving' : 'amount');
      setServingId(start.servingId ?? '');
      setCount('1');
      setAmount('100');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [food]);

  let portion = null;
  if (food) {
    const [min, max] = RANGE[mode];
    const number = Number(mode === 'serving' ? count : amount);
    if ((mode === 'serving' ? count : amount) !== '' && number >= min && number <= max) {
      portion = mode === 'serving' ? { servingId, count: number } : { quantity: number };
    }
  }
  const preview = food && portion ? previewNutrition(food, portion) : null;

  async function add() {
    if (!portion) return;
    setSaving(true);
    const entry = await logFood({ food, mealType, date, portion });
    setSaving(false);
    if (entry) onClose();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}
      onClick={(event) => event.target === ref.current && !saving && onClose()}
      className="sheet m-0 mt-auto w-full max-w-none rounded-b-none rounded-t-3xl border border-line bg-cream p-0 shadow-lift backdrop:bg-ink/40 md:m-auto md:w-[calc(100%-2rem)] md:max-w-md md:rounded-3xl"
    >
      {food && (
        <div className="px-5 pb-safe pt-3">
          <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-line md:hidden" />
          <div className="mt-3 flex items-start gap-3 md:mt-1">
            <Thumb src={food.image} kind="foods" slug={food.slug} width={200} ratio="" className="h-16 w-16 shrink-0 rounded-xl" eager />
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-2xl font-medium leading-tight text-ink">{food.name}</h2>
              <p className="mt-0.5 text-xs text-muted">{food.nutrition.calories} kcal per 100 {food.baseUnit}</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-brand-50"><X className="h-5 w-5" aria-hidden="true" /></button>
          </div>

          {food.servings.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Portion">
              {food.servings.map((s) => {
                const active = mode === 'serving' && servingId === s.id;
                return (
                  <button key={s.id} type="button" role="radio" aria-checked={active} onClick={() => { setMode('serving'); setServingId(s.id); }}
                    className={`min-h-[40px] rounded-lg border px-3 text-sm font-medium active:scale-95 ${active ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-card text-ink hover:bg-brand-50'}`}>
                    {s.label} <span className={active ? 'text-white/70' : 'text-muted'}>({s.amount} {food.baseUnit})</span>
                  </button>
                );
              })}
              <button type="button" role="radio" aria-checked={mode === 'amount'} onClick={() => setMode('amount')}
                className={`min-h-[40px] rounded-lg border px-3 text-sm font-medium active:scale-95 ${mode === 'amount' ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-card text-ink hover:bg-brand-50'}`}>
                Exact {food.baseUnit}
              </button>
            </div>
          )}

          <div className="mt-4">
            {mode === 'serving'
              ? <Stepper value={count} onChange={setCount} step={0.5} label="Number of servings" unit={count === '1' ? 'serving' : 'servings'} />
              : <Stepper value={amount} onChange={setAmount} step={10} label={`Amount in ${food.baseUnit}`} unit={food.baseUnit} />}
            {!portion && <p role="alert" className="mt-2 text-xs text-danger">{mode === 'serving' ? 'Enter 0.25 to 50 servings.' : `Enter 0.1 to 10000 ${food.baseUnit}.`}</p>}
          </div>

          <dl className="mt-4 grid grid-cols-4 gap-2 text-center" aria-live="polite">
            {[['Calories', preview?.calories, 'kcal'], ['Protein', preview?.proteinG, 'g'], ['Carbs', preview?.carbsG, 'g'], ['Fat', preview?.fatG, 'g']].map(([label, value, unit]) => (
              <div key={label} className="rounded-xl bg-card px-1 py-2">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="mt-0.5 text-base font-bold tabular text-ink">{value ?? '–'}<span className="text-xs font-medium text-muted"> {unit}</span></dd>
              </div>
            ))}
          </dl>

          <MealPicker value={mealType} onChange={onMealChange} className="mt-4" />

          <Button size="lg" className="mt-4 w-full" onClick={add} loading={saving} disabled={!portion}>
            Add to {MEAL_LABELS[mealType].toLowerCase()}{portion ? ` · ${portionLabel(food, portion)}` : ''}
          </Button>
          <p className="mt-3 text-center text-sm">
            <Link to={`/foods/${food.id}?meal=${mealType}&date=${date}`} className="font-medium text-brand-700 underline underline-offset-2">Full details</Link>
          </p>
        </div>
      )}
    </dialog>
  );
}
