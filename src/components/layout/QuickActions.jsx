import { BookOpen, CalendarPlus, Check, ChevronRight, Dumbbell, Droplets, LogOut, Plus, Scale, Search, Target, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/navigation.js';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { notifyDataChanged, useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { bumpFoodLog } from '../../hooks/useFoodLog.js';
import { closeQuickAdd, useQuickAdd } from '../../hooks/useQuickAdd.js';
import { useStartWorkout } from '../../hooks/useStartWorkout.js';
import { listFoods } from '../../services/foodService.js';
import { addWater } from '../../services/hydrationService.js';
import { deleteEntry } from '../../services/mealService.js';
import { listMyWorkouts, listSessions } from '../../services/workoutLogService.js';
import { localDateKey } from '../../utils/dates.js';
import { dietQuery, resolveDiet } from '../../utils/diet.js';
import { defaultPortion, logFood, portionLabel, previewNutrition } from '../../utils/logFood.jsx';
import { formatVolume } from '../../utils/units.js';
import RecentFoods from '../food/RecentFoods.jsx';
import { Thumb } from '../ui/Thumb.jsx';

// Which meal to suggest by the time of day (device clock).
export function mealForNow(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 15) return 'lunch';
  if (hour >= 15 && hour < 18) return 'snack';
  return 'dinner';
}

const MORE = [
  { to: '/progress/measurements', icon: Scale, label: 'Log weight' },
  { to: '/meal-plans', icon: CalendarPlus, label: 'Plan a meal' },
  { to: '/diary', icon: BookOpen, label: 'Open diary' },
  { to: '/progress/goals', icon: Target, label: 'Set a goal' },
];

// The one place for things people do many times a day, so none of them needs a page change:
//  1. pick the meal (already set from the time of day), 2. type a food, 3. tap + . That is the whole food flow.
// Water is one tap. A workout is one tap to resume, start a saved one, or start an empty one.
// Opens from the "+" on phones, "Quick add" on desktop, and the dashboard tiles (see hooks/useQuickAdd.js).
export default function QuickActions({ onSignOut }) {
  const { open, meal: requestedMeal, focus } = useQuickAdd();
  const dialogRef = useRef(null);
  const searchRef = useRef(null);
  const titleId = useId();
  const location = useLocation();
  const { user } = useAuth();
  const unit = user?.preferences?.volumeUnit ?? 'ml';
  const today = localDateKey();
  const [meal, setMeal] = useState(mealForNow());
  const [text, setText] = useState('');
  const [allDiets, setAllDiets] = useState(false);
  const [note, setNote] = useState(null); // the confirmation shown inside the sheet (a toast would sit behind it)
  const [busy, setBusy] = useState('');
  const { start, starting } = useStartWorkout();
  const q = useDebounced(text.trim(), 250);

  const resolved = resolveDiet(user, allDiets ? 'all' : '');
  const diet = dietQuery(user, resolved);
  const browse = NAV_ITEMS.filter((item) => !item.primary);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setMeal(requestedMeal ?? mealForNow());
      setNote(null);
      if (focus === 'food') setTimeout(() => searchRef.current?.focus(), 60);
    }
    if (!open && dialog.open) {
      dialog.close();
      setText('');
    }
  }, [open, requestedMeal, focus]);
  useEffect(() => { if (open) closeQuickAdd(); }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!note) return undefined;
    const timer = setTimeout(() => setNote(null), 7000);
    return () => clearTimeout(timer);
  }, [note]);

  const results = useAsync(async () => (open && q ? listFoods({ q, diet: diet || undefined, limit: 8 }) : null), [open, q, diet]);
  const workouts = useAsync(async () => (open
    ? { open: (await listSessions({ status: 'in_progress', limit: 1 })).items[0], saved: (await listMyWorkouts({ page: 1, limit: 3 })).items }
    : null), [open]);

  async function add(food) {
    setBusy(food.id);
    const entry = await logFood({ food, mealType: meal, date: today, quiet: true });
    setBusy('');
    if (entry) setNote({ text: `${food.name} added to ${MEAL_LABELS[meal].toLowerCase()}`, detail: `${entry.nutrition?.calories ?? previewNutrition(food, defaultPortion(food)).calories} kcal`, entryId: entry.id });
  }
  const recentAdded = ({ entry, name, calories, mealType }) => setNote({ text: `${name} added to ${MEAL_LABELS[mealType].toLowerCase()}`, detail: `${calories} kcal`, entryId: entry.id });

  async function undo() {
    const id = note?.entryId;
    setNote(null);
    if (!id) return;
    try {
      await deleteEntry(id);
      bumpFoodLog();
    } catch {
      /* already gone: nothing to undo */
    }
  }

  async function water(ml) {
    setBusy(`water${ml}`);
    try {
      await addWater(today, ml);
      notifyDataChanged();
      setNote({ text: `${formatVolume(ml, unit)} of water added` });
    } catch (error) {
      setNote({ text: error.message, error: true });
    } finally {
      setBusy('');
    }
  }

  const searching = q.length > 0;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); closeQuickAdd(); }}
      onClick={(event) => event.target === dialogRef.current && closeQuickAdd()}
      className="sheet m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-b-none rounded-t-3xl border border-line bg-cream p-0 shadow-lift backdrop:bg-ink/40 md:m-auto md:max-h-[88vh] md:w-[calc(100%-2rem)] md:max-w-lg md:rounded-3xl"
    >
      <div className="px-5 pb-safe pt-3">
        <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-line md:hidden" />
        <div className="mt-3 flex items-start justify-between gap-3 md:mt-1">
          <div>
            <h2 id={titleId} className="font-display text-3xl font-normal text-ink">Add to today</h2>
            <p className="mt-0.5 text-xs text-muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          </div>
          <button type="button" onClick={closeQuickAdd} aria-label="Close" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-brand-50"><X className="h-5 w-5" aria-hidden="true" /></button>
        </div>

        {note && (
          <div role="status" className={`mt-3 flex items-center gap-3 rounded-xl px-4 py-3 text-sm ${note.error ? 'bg-danger/10 text-danger' : 'bg-brand-900 text-white'}`}>
            {!note.error && <Check className="h-4 w-4 shrink-0 text-brand-200" aria-hidden="true" />}
            <p className="min-w-0 flex-1"><span className="font-semibold">{note.text}</span>{note.detail && <span className="text-white/70"> · {note.detail}</span>}</p>
            {note.entryId && <button type="button" onClick={undo} className="rounded-md px-2 py-1 font-semibold text-brand-200 hover:bg-white/10">Undo</button>}
          </div>
        )}

        <section aria-label="Log food" className="mt-4">
          <div role="group" aria-label="Meal" className="flex gap-1.5">
            {MEAL_ORDER.map((m) => (
              <button key={m} type="button" aria-pressed={meal === m} onClick={() => setMeal(m)}
                className={`min-h-[40px] flex-1 rounded-full border px-2 text-sm font-medium transition-colors ${meal === m ? 'border-brand-800 bg-brand-800 text-cream' : 'border-line bg-card text-ink hover:bg-brand-50'}`}>{MEAL_LABELS[m]}</button>
            ))}
          </div>
          <div className="relative mt-3">
            <label htmlFor="quick-food" className="sr-only">Search a food to add to {MEAL_LABELS[meal].toLowerCase()}</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input id="quick-food" ref={searchRef} type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search a food, for example roti or banana" autoComplete="off"
              className="w-full rounded-full border border-line bg-card py-3 pl-11 pr-4 text-base" />
          </div>

          {searching && (
            <div aria-live="polite" className="mt-3">
              {results.loading && !results.data && <p role="status" className="px-1 py-3 text-sm text-muted">Searching…</p>}
              {results.error && <p className="px-1 py-3 text-sm text-danger">Could not search. Check your connection and try again.</p>}
              {results.data && results.data.items.length === 0 && (
                <p className="px-1 py-3 text-sm text-muted">No foods found{diet ? ' for your diet' : ''}. {resolved.fromProfile && <button type="button" onClick={() => setAllDiets(true)} className="font-semibold text-brand-700 underline underline-offset-2">Search all foods</button>}</p>
              )}
              {results.data && results.data.items.length > 0 && (
                <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
                  {results.data.items.map((food) => {
                    const portion = defaultPortion(food);
                    return (
                      <li key={food.id} className="flex items-center gap-3 px-3 py-2">
                        <Thumb src={food.image} kind="foods" slug={food.slug} width={120} ratio="" className="h-11 w-11 shrink-0 rounded-lg" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">{food.name}</p>
                          <p className="truncate text-xs text-muted">{portionLabel(food, portion)} · {previewNutrition(food, portion).calories} kcal</p>
                        </div>
                        <button type="button" onClick={() => add(food)} disabled={busy !== ''} aria-label={`Add ${food.name} to ${MEAL_LABELS[meal].toLowerCase()}`}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white transition-[transform,background-color] hover:bg-brand-900 active:scale-90 disabled:opacity-60"><Plus className="h-5 w-5" aria-hidden="true" /></button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                <Link to={`/foods?q=${encodeURIComponent(q)}&meal=${meal}&date=${today}`} className="font-medium text-brand-700 underline underline-offset-2">Choose a different amount</Link>
                {resolved.fromProfile && <button type="button" onClick={() => setAllDiets(true)} className="text-muted underline underline-offset-2">Show all diets</button>}
              </div>
            </div>
          )}

          {!searching && open && <RecentFoods mealType={meal} date={today} className="mt-4" onAdded={recentAdded} />}
        </section>

        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-800"><Droplets className="h-5 w-5" aria-hidden="true" /></span>
          <p className="flex-1 text-sm font-medium text-ink">Water</p>
          {[250, 500].map((ml) => (
            <button key={ml} type="button" onClick={() => water(ml)} disabled={busy !== ''}
              className="min-h-[44px] rounded-lg border border-line bg-cream px-3 text-sm font-semibold text-ink transition-[transform,background-color] active:scale-95 hover:bg-brand-50 disabled:opacity-60">
              {busy === `water${ml}` ? 'Adding' : `+ ${formatVolume(ml, unit)}`}
            </button>
          ))}
        </div>

        <section aria-label="Workout" className="mt-3 rounded-2xl border border-line bg-card p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-800"><Dumbbell className="h-5 w-5" aria-hidden="true" /></span>
            <p className="flex-1 text-sm font-medium text-ink">{workouts.data?.open ? `In progress: ${workouts.data.open.name}` : 'Workout'}</p>
            {workouts.data?.open
              ? <Link to={`/log/${workouts.data.open.id}`} className="inline-flex min-h-[44px] items-center rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-900">Resume</Link>
              : <button type="button" onClick={() => start(undefined)} disabled={starting} className="min-h-[44px] rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white transition-[transform,background-color] active:scale-95 hover:bg-brand-900 disabled:opacity-60">{starting ? 'Starting' : 'Start empty'}</button>}
          </div>
          {!workouts.data?.open && workouts.data?.saved.length > 0 && (
            <ul className="mt-2 divide-y divide-line border-t border-line">
              {workouts.data.saved.map((w) => (
                <li key={w.id} className="flex items-center gap-3 py-2">
                  <p className="min-w-0 flex-1 truncate text-sm text-ink">{w.name}</p>
                  <button type="button" onClick={() => start({ type: 'custom', workoutId: w.id })} disabled={starting} className="min-h-[40px] rounded-lg border border-line bg-cream px-3 text-sm font-semibold text-ink hover:bg-brand-50 disabled:opacity-60">Start</button>
                </li>
              ))}
            </ul>
          )}
          <Link to="/workouts" className="mt-2 inline-flex min-h-[40px] items-center gap-1 text-sm font-medium text-brand-700 underline underline-offset-2">Choose a plan<ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>
        </section>

        <div className="mt-3 grid grid-cols-2 gap-2">
          {MORE.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to} className="flex min-h-[48px] items-center gap-2.5 rounded-xl border border-line bg-card px-3 text-sm font-medium text-ink transition-colors hover:bg-brand-50">
              <Icon className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />{label}
            </Link>
          ))}
        </div>

        <p className="mt-5 text-xs text-muted">Browse</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {browse.map(({ to, label }) => (
            <Link key={to} to={to} className="inline-flex min-h-[40px] items-center rounded-full border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-brand-50">{label}</Link>
          ))}
          <Link to="/exercises" className="inline-flex min-h-[40px] items-center rounded-full border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-brand-50">Exercises</Link>
        </div>

        {onSignOut && (
          <button type="button" onClick={onSignOut} className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-muted hover:text-ink md:hidden"><LogOut className="h-4 w-4" aria-hidden="true" />Sign out</button>
        )}
      </div>
    </dialog>
  );
}
