import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useFoodLogVersion } from '../../hooks/useFoodLog.js';
import { useGreeting } from '../../hooks/useGreeting.js';
import { usePublicContent } from '../../hooks/usePublicContent.js';
import { getDay, getMealSummary } from '../../services/mealService.js';
import { addDays, localDateKey } from '../../utils/dates.js';
import GoalsSnapshot from '../progress/GoalsSnapshot.jsx';
import HydrationSnapshot from '../hydration/HydrationSnapshot.jsx';
import WorkoutSnapshot from '../workouts/WorkoutSnapshot.jsx';
import DashboardHero from './DashboardHero.jsx';
import Disclosure from '../../components/ui/Disclosure.jsx';
import QuickLog, { loggingStreak } from './QuickLog.jsx';
import TodayCard from './TodayCard.jsx';
import TodayMeals from './TodayMeals.jsx';
import WeekGlance from './WeekGlance.jsx';
import { mealForNow } from '../../components/layout/QuickActions.jsx';

// Everything here comes from saved diary, water and workout entries and the person's targets.
// "Next up" and the default banner are worked out from the same data; nothing is invented.
const MEAL_START = { breakfast: 5, lunch: 11, snack: 15, dinner: 18 };

function nextUp(day, hour) {
  const items = [];
  if (!day.target) items.push({ text: 'Add your details to get daily calorie and macro targets.', to: '/onboarding', label: 'Set up targets' });
  const due = MEAL_ORDER.find((m) => hour >= MEAL_START[m] && day.meals[m].entries.length === 0 && m !== 'snack');
  if (due) items.push({ text: `${MEAL_LABELS[due]} is not logged yet.`, to: `/foods?meal=${due}&date=${localDateKey()}&focus=1`, label: `Log ${MEAL_LABELS[due].toLowerCase()}` });
  return items.slice(0, 2);
}

export default function DashboardPage() {
  const { user } = useAuth();
  const greeting = useGreeting();
  const { content } = usePublicContent();
  const today = localDateKey();
  const version = useFoodLogVersion();
  const { data, error, loading, reload } = useAsync(() => getDay(today), [today]);
  const { data: days } = useAsync(() => getMealSummary(addDays(today, -45), today), [today, version]);
  const streak = days ? loggingStreak(days, today) : 0;
  const first = user.name.split(' ')[0];
  const dateLine = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  // The managed banner if an admin made one; otherwise one built from today's real numbers.
  const managed = content?.hero?.dashboard;
  const fallback = data && (data.target
    ? { title: data.progress.remaining.calories >= 0 ? `${data.progress.remaining.calories.toLocaleString()} kcal left today` : 'Calories are above target today', body: data.totals.entryCount ? `${data.totals.calories.toLocaleString()} kcal logged so far.` : 'Nothing logged yet. Start with the next meal.', link: { url: `/add-food?meal=${mealForNow()}`, label: 'Add food' } }
    : { title: 'Set your daily targets', body: 'A few details give you a calorie and macro target to follow.', link: { url: '/onboarding', label: 'Add your details' } });
  const hero = managed ?? fallback;
  const suggestions = data ? nextUp(data, new Date().getHours()) : [];

  return (
    <div className="mx-auto max-w-6xl space-y-5 md:space-y-6">
      <DashboardHero greeting={greeting} first={first} dateLine={dateLine} hero={hero} streak={streak} />

      <QuickLog date={today} />

      <div className="grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {loading && !data && <div role="status" aria-label="Loading today"><Skeleton className="h-64 w-full" /></div>}
          {error && <Card><EmptyState title="Could not load today" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
          {data && <TodayCard day={data} />}
        </div>
        <div className="lg:col-span-5"><HydrationSnapshot /></div>
      </div>

      {data && (
        <div className="grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7"><TodayMeals day={data} date={today} /></div>
          <div className="lg:col-span-5"><WorkoutSnapshot /></div>
        </div>
      )}

      {data && (
        <Disclosure title="This week and your goals" summary="Calories for the week, goals and what to do next">
          <div className="grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-3">
            <WeekGlance />
            <div className="lg:col-span-2"><GoalsSnapshot /></div>
          </div>
          {suggestions.length > 0 && (
            <Card as="section" aria-labelledby="next-title" className="mt-5 border-brand-200 bg-brand-50">
              <h2 id="next-title" className="font-display text-2xl font-normal text-ink">Next up</h2>
              <ul className="mt-3 space-y-3">
                {suggestions.map((s) => (
                  <li key={s.to} className="text-sm text-ink">{s.text}{' '}<Link to={s.to} className="font-semibold text-brand-800 underline underline-offset-2">{s.label}</Link></li>
                ))}
              </ul>
            </Card>
          )}
        </Disclosure>
      )}

      {data && (
        <p className="text-xs text-muted">
          Targets are estimates for general guidance, not medical advice.{' '}
          <Link to="/profile" className="underline underline-offset-2">How targets are calculated</Link>
        </p>
      )}
    </div>
  );
}
