import { Apple, BookOpen, CalendarPlus, Check, Droplets, Dumbbell, LogOut, Scale, Target, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/navigation.js';
import { notifyDataChanged } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { closeQuickAdd, useQuickAdd } from '../../hooks/useQuickAdd.js';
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

const MORE = [
  { to: '/progress/measurements', icon: Scale, label: 'Log weight' },
  { to: '/meal-plans', icon: CalendarPlus, label: 'Plan a meal' },
  { to: '/diary', icon: BookOpen, label: 'Open diary' },
  { to: '/progress/goals', icon: Target, label: 'Set a goal' },
];

const bigTile = 'flex min-h-[112px] flex-col justify-between rounded-2xl p-4 text-left transition-[transform,background-color] active:scale-[0.98]';

// The "+" menu. Food and workouts each have their own page (/add-food, /start-workout); water is added right here with
// one tap. Opens from the + in the phone bar and from "Quick add" in the desktop header (see hooks/useQuickAdd.js).
export default function QuickActions({ onSignOut }) {
  const { open } = useQuickAdd();
  const dialogRef = useRef(null);
  const titleId = useId();
  const location = useLocation();
  const { user } = useAuth();
  const unit = user?.preferences?.volumeUnit ?? 'ml';
  const [busy, setBusy] = useState(0);
  const [note, setNote] = useState(null);
  const browse = NAV_ITEMS.filter((item) => !item.primary);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) { dialog.showModal(); setNote(null); }
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useEffect(() => { if (open) closeQuickAdd(); }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!note) return undefined;
    const timer = setTimeout(() => setNote(null), 5000);
    return () => clearTimeout(timer);
  }, [note]);

  async function water(ml) {
    setBusy(ml);
    try {
      await addWater(localDateKey(), ml);
      notifyDataChanged();
      setNote({ text: `${formatVolume(ml, unit)} of water added` }); // shown here: a toast would sit behind this dialog
    } catch (error) {
      setNote({ text: error.message, error: true });
    } finally {
      setBusy(0);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); closeQuickAdd(); }}
      onClick={(event) => event.target === dialogRef.current && closeQuickAdd()}
      className="sheet m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-b-none rounded-t-3xl border border-line bg-cream p-0 shadow-lift backdrop:bg-ink/40 md:m-auto md:max-h-[88vh] md:w-[calc(100%-2rem)] md:max-w-md md:rounded-3xl"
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

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Link to={`/add-food?meal=${mealForNow()}`} className={`${bigTile} bg-brand-800 text-cream hover:bg-brand-900`}>
            <Apple className="h-7 w-7" aria-hidden="true" />
            <span><span className="block text-lg font-semibold">Add food</span><span className="block text-xs text-cream/75">Search and log a meal</span></span>
          </Link>
          <Link to="/start-workout" className={`${bigTile} bg-brand-900 text-cream hover:bg-brand-800`}>
            <Dumbbell className="h-7 w-7" aria-hidden="true" />
            <span><span className="block text-lg font-semibold">Start workout</span><span className="block text-xs text-cream/75">Resume, saved or empty</span></span>
          </Link>
        </div>

        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-800"><Droplets className="h-5 w-5" aria-hidden="true" /></span>
          <p className="flex-1 text-sm font-medium text-ink">Water</p>
          {[250, 500].map((ml) => (
            <button key={ml} type="button" onClick={() => water(ml)} disabled={busy !== 0}
              className="min-h-[44px] rounded-lg border border-line bg-cream px-3 text-sm font-semibold text-ink transition-[transform,background-color] active:scale-95 hover:bg-brand-50 disabled:opacity-60">
              {busy === ml ? 'Adding' : `+ ${formatVolume(ml, unit)}`}
            </button>
          ))}
        </div>
        {note && (
          <p role="status" className={`mt-2 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ${note.error ? 'bg-danger/10 text-danger' : 'bg-brand-900 text-white'}`}>
            {!note.error && <Check className="h-4 w-4 shrink-0 text-brand-200" aria-hidden="true" />}{note.text}
          </p>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2">
          {MORE.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to} className="flex min-h-[52px] items-center gap-2.5 rounded-xl border border-line bg-card px-3 text-sm font-medium text-ink transition-colors hover:bg-brand-50">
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
