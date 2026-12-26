import { Apple, Droplets, Dumbbell, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import RecentFoods from '../../components/food/RecentFoods.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { mealForNow } from '../../components/layout/QuickActions.jsx';
import { openQuickAdd } from '../../hooks/useQuickAdd.js';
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

const tile = 'flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-line bg-cream px-2 text-center text-sm font-medium text-ink transition-[transform,background-color,border-color] hover:border-brand-200 hover:bg-brand-50 active:scale-95';

// The four things people do many times a day, one tap each. Food, workout and progress open their pages; water is
// saved the moment it is tapped. "Log again" below re-adds a food eaten before.
export default function QuickLog({ date }) {
  const { user } = useAuth();
  const unit = user?.preferences?.volumeUnit ?? 'ml';
  const meal = mealForNow();
  const [adding, setAdding] = useState(false);

  async function water() {
    setAdding(true);
    try {
      await addWater(date, 250);
      notifyDataChanged();
      toast.success(`Added ${formatVolume(250, unit)} of water`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setAdding(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="quick-title" className="h-full p-5">
      <h2 id="quick-title" className="font-display text-2xl font-normal text-ink">Quick actions</h2>
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
        <button type="button" onClick={() => openQuickAdd({ meal, focus: 'food' })} className={tile}>
          <Apple className="h-6 w-6 text-brand-700" aria-hidden="true" />Add food
        </button>
        <button type="button" onClick={() => openQuickAdd()} className={tile}>
          <Dumbbell className="h-6 w-6 text-brand-700" aria-hidden="true" />Start workout
        </button>
        <button type="button" onClick={water} disabled={adding} aria-label={`Log water: add ${formatVolume(250, unit)}`} className={`${tile} disabled:opacity-60`}>
          <Droplets className="h-6 w-6 text-brand-700" aria-hidden="true" />Log water
        </button>
        <Link to="/progress" className={tile}>
          <TrendingUp className="h-6 w-6 text-brand-700" aria-hidden="true" />Track progress
        </Link>
      </div>
      <RecentFoods mealType={meal} date={date} className="mt-5" />
    </Card>
  );
}
