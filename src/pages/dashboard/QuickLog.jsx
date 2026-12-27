import { Apple, Droplets, Dumbbell } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { mealForNow } from '../../components/layout/QuickActions.jsx';
import { notifyDataChanged } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { addWater } from '../../services/hydrationService.js';
import { addDays } from '../../utils/dates.js';
import { formatVolume } from '../../utils/units.js';

// Days in a row (ending today, or yesterday if today is still empty) with at least one logged food.
export function loggingStreak(days, today) {
  const logged = new Set(days.filter((d) => d.entryCount > 0).map((d) => d.date));
  let cursor = logged.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (logged.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

const tile = 'flex min-h-[56px] items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 text-sm font-semibold text-ink shadow-soft transition-[transform,background-color,border-color] hover:border-brand-200 hover:bg-brand-50 active:scale-[0.97]';

// The three things people do most, one tap each, in a single slim row. Food and workouts open their own pages; water is
// saved the moment it is tapped (the button shows a spinner and then a check, and the numbers below update).
export default function QuickLog({ date }) {
  const { user } = useAuth();
  const unit = user?.preferences?.volumeUnit ?? 'ml';
  const [state, setState] = useState('idle'); // idle | adding | done

  async function water() {
    if (state === 'adding') return;
    setState('adding');
    try {
      await addWater(date, 250);
      notifyDataChanged();
      setState('done');
      toast.success(`Added ${formatVolume(250, unit)} of water`);
      setTimeout(() => setState('idle'), 1200);
    } catch (error) {
      toast.error(error.message);
      setState('idle');
    }
  }

  return (
    <section aria-label="Quick actions" className="grid grid-cols-3 gap-2 sm:gap-3">
      <Link to={`/add-food?meal=${mealForNow()}`} className={tile}><Apple className="h-5 w-5 text-brand-700" aria-hidden="true" />Add food</Link>
      <Link to="/start-workout" className={tile}><Dumbbell className="h-5 w-5 text-brand-700" aria-hidden="true" />Workout</Link>
      <button type="button" onClick={water} aria-busy={state === 'adding' || undefined} aria-label={`Log water: add ${formatVolume(250, unit)}`} className={`${tile} aria-busy:cursor-progress`}>
        <Droplets className={`h-5 w-5 ${state === 'done' ? 'text-brand-700' : 'text-brand-700'} ${state === 'adding' ? 'animate-pulse' : ''}`} aria-hidden="true" />
        {state === 'done' ? 'Added' : 'Water'}
      </button>
    </section>
  );
}
