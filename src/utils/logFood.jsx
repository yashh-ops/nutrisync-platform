import { Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { MEAL_LABELS } from '../constants/meals.js';
import { bumpFoodLog } from '../hooks/useFoodLog.js';
import { addEntry, deleteEntry } from '../services/mealService.js';

// ---- portions --------------------------------------------------------------------------------------------------
// A portion is either { servingId, count } (for example 2 x 1 medium roti) or { quantity } in g or ml.
// The numbers below use the same maths and rounding as the server (calories whole, the rest one decimal), so the
// preview matches what ends up in the diary. The server still does the real calculation when the entry is saved.
export function defaultPortion(food) {
  const first = food.servings?.[0];
  return first ? { servingId: first.id, count: 1 } : { quantity: 100 };
}

export function portionQuantity(food, portion) {
  if (portion.quantity !== undefined) return portion.quantity;
  const serving = food.servings.find((s) => s.id === portion.servingId);
  return serving ? Math.round(serving.amount * portion.count * 100) / 100 : 0;
}

export function previewNutrition(food, portion) {
  const factor = portionQuantity(food, portion) / 100;
  const n = food.nutrition;
  const one = (value) => Math.round(value * factor * 10) / 10;
  return { calories: Math.round(n.calories * factor), proteinG: one(n.proteinG), carbsG: one(n.carbsG), fatG: one(n.fatG) };
}

export function portionLabel(food, portion) {
  if (portion.quantity !== undefined) return `${portion.quantity} ${food.baseUnit}`;
  const serving = food.servings.find((s) => s.id === portion.servingId);
  return serving ? `${portion.count} × ${serving.label}` : '';
}

const portionBody = (portion) => (portion.quantity !== undefined ? { quantity: portion.quantity } : { servingId: portion.servingId, count: portion.count });

// ---- the confirmation ------------------------------------------------------------------------------------------
// Shows what was added and lets the person undo it right there, so adding is one tap and a mistake is one more.
function AddedToast({ t, name, mealType, calories, entryId }) {
  async function undo() {
    toast.dismiss(t.id);
    try {
      await deleteEntry(entryId);
      bumpFoodLog();
      toast('Removed');
    } catch (error) {
      toast.error(error.message);
    }
  }
  return (
    <div role="status" className={`${t.visible ? 'animate-pop' : 'opacity-0'} flex w-[22rem] max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl bg-brand-900 px-4 py-3 text-sm text-white shadow-float`}>
      <Check className="h-4 w-4 shrink-0 text-brand-200" aria-hidden="true" />
      <p className="min-w-0 flex-1 truncate">
        <span className="font-semibold">{name}</span> added to {MEAL_LABELS[mealType].toLowerCase()}
        <span className="text-white/70"> · {calories} kcal</span>
      </p>
      <button type="button" onClick={undo} className="rounded-md px-2 py-1 font-semibold text-brand-200 hover:bg-white/10">Undo</button>
      <Link to="/diary" onClick={() => toast.dismiss(t.id)} className="rounded-md px-2 py-1 font-semibold text-white hover:bg-white/10">Diary</Link>
    </div>
  );
}

// Adds one entry and shows the confirmation. Returns the saved entry, or null if it failed (the error is already shown).
async function save({ foodId, name, mealType, date, portion, calories, quiet = false }) {
  try {
    const entry = await addEntry({ date, mealType, foodId, ...portionBody(portion) });
    bumpFoodLog();
    if (!quiet) toast.custom((t) => <AddedToast t={t} name={name} mealType={mealType} calories={entry.nutrition?.calories ?? calories} entryId={entry.id} />, { duration: 5000 });
    return entry;
  } catch (error) {
    toast.error(error.message);
    return null;
  }
}

// From a food card or the quick-add sheet.
export const logFood = ({ food, mealType, date, portion = defaultPortion(food), quiet = false }) =>
  save({ foodId: food.id, name: food.name, mealType, date, portion, calories: previewNutrition(food, portion).calories, quiet });

// From the "log again" list: same food, same portion as last time, into the chosen meal.
export const logRecent = ({ item, mealType, date, quiet = false }) =>
  save({ foodId: item.foodId, name: item.name, mealType, date, quiet, calories: item.calories, portion: item.servingId ? { servingId: item.servingId, count: item.count } : { quantity: item.quantity } });
