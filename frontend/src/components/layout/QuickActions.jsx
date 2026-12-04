import { BookOpen, CalendarPlus, ChevronRight, Droplets, LogOut, Scale, Target, Utensils, X, Dumbbell } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/navigation.js';
import { notifyDataChanged } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import RecentFoods from '../food/RecentFoods.jsx';
import { addWater } from '../../services/hydrationService.js';
import { localDateKey } from '../../utils/dates.js';
import { formatVolume } from '../../utils/units.js';

// Which meal to suggest by the time of day (device clock).
export function mealForNow(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 15) return 'lunch';
  if (hour >= 15 && hour < 18) return 'snack';
  return 'dinner';
}
const MEAL_WORDS = { breakfast: 'breakfast', lunch: 'lunch', snack: 'a snack', dinner: 'dinner' };

const OTHERS = [
  { to: '/workouts', icon: Dumbbell, label: 'Start a workout', hint: 'Pick a plan, or one of your own' },
  { to: '/progress/measurements', icon: Scale, label: 'Log weight', hint: 'Add a measurement' },
  { to: '/meal-plans', icon: CalendarPlus, label: 'Plan a meal', hint: 'Put a recipe on a day of your week' },
  { to: '/diary', icon: BookOpen, label: 'Open today\u2019s diary', hint: 'See and edit what you logged' },
  { to: '/progress/goals', icon: Target, label: 'Set a goal', hint: 'Track a weekly target' },
];

// One place for the actions people repeat every day. Opens from the "+" on phones and from "Quick add" on desktop.
// Water is added right here (real entry, then every open screen refreshes); everything else opens its page.
export default function QuickActions({ open, onClose, onSignOut }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const location = useLocation();
  const { user } = useAuth();
  const unit = user?.preferences?.volumeUnit ?? 'ml';
  const [adding, setAdding] = useState(0);
  const meal = mealForNow();
  const today = localDateKey();
  const browse = NAV_ITEMS.filter((item) => !item.primary);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useEffect(() => { if (open) onClose(); }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  async function water(ml) {
    setAdding(ml);
    try {
      await addWater(today, ml);
      notifyDataChanged();
      toast.success(`Added ${formatVolume(ml, unit)} of water`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setAdding(0);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      className="sheet m-0 mt-auto w-full max-w-none rounded-b-none rounded-t-3xl border border-line bg-cream p-0 shadow-lift backdrop:bg-ink/40 md:m-auto md:w-[calc(100%-2rem)] md:max-w-md md:rounded-3xl"
    >
      <div className="px-5 pb-safe pt-3">
        <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-line md:hidden" />
        <div className="mt-3 flex items-start justify-between gap-3 md:mt-1">
          <div>
            <h2 id={titleId} className="text-2xl font-medium text-ink">Add to today</h2>
            <p className="mt-0.5 text-xs text-muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-brand-50"><X className="h-5 w-5" aria-hidden="true" /></button>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-800"><Droplets className="h-5 w-5" aria-hidden="true" /></span>
          <p className="flex-1 text-sm font-medium text-ink">Water</p>
          {[250, 500].map((ml) => (
            <button key={ml} type="button" onClick={() => water(ml)} disabled={adding !== 0}
              className="min-h-[44px] rounded-lg border border-line bg-cream px-3 text-sm font-semibold text-ink transition-[transform,background-color] active:scale-95 hover:bg-brand-50 disabled:opacity-60">
              {adding === ml ? 'Adding' : `+ ${formatVolume(ml, unit)}`}
            </button>
          ))}
        </div>

        {open && <RecentFoods mealType={meal} date={today} className="mt-4" />}

        <Link to={`/foods?meal=${meal}&date=${today}&focus=1`} className="mt-3 flex min-h-[64px] items-center gap-3 rounded-2xl bg-brand-800 p-4 text-white transition-[transform,background-color] active:scale-[0.99] hover:bg-brand-900">
          <Utensils className="h-6 w-6 shrink-0" aria-hidden="true" />
          <span className="flex-1">
            <span className="block text-base font-semibold">Log food</span>
            <span className="block text-sm text-white/75">Search the food list and add {MEAL_WORDS[meal]}</span>
          </span>
          <ChevronRight className="h-5 w-5 text-white/70" aria-hidden="true" />
        </Link>

        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-card">
          {OTHERS.map(({ to, icon: Icon, label, hint }) => (
            <li key={to}>
              <Link to={to} className="flex min-h-[56px] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-brand-50">
                <Icon className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                <span className="flex-1"><span className="block text-sm font-medium text-ink">{label}</span><span className="block text-xs text-muted">{hint}</span></span>
                <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>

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
