import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ChartFrame from '../../components/charts/ChartFrame.jsx';
import DailyBars from '../../components/charts/DailyBars.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { getMealSummary } from '../../services/mealService.js';
import { getOverview } from '../../services/progressService.js';
import { addDays, formatMonth, formatShortDate, localDateKey, shiftPeriod, weekdayInitial } from '../../utils/dates.js';
import { METRIC_LABELS, formatChange, formatMetric } from '../../utils/measurements.js';
import { formatVolume, mlToUnit, volumeLabel } from '../../utils/units.js';
import { formatDuration, formatWeight } from '../../utils/workoutLog.js';
import { loggingStreak } from '../dashboard/QuickLog.jsx';
import ProgressTabs from './ProgressTabs.jsx';

const Stat = ({ label, value, note }) => (
  <div className="rounded-lg bg-cream px-3 py-3"><dt className="text-xs text-muted">{label}</dt><dd className="mt-0.5 font-display text-2xl font-normal leading-tight tabular text-ink">{value}</dd>{note && <dd className="text-xs text-muted">{note}</dd>}</div>
);

export default function ProgressPage() {
  const { user } = useAuth();
  const prefs = user.preferences ?? {};
  const volume = prefs.volumeUnit ?? 'ml';
  const today = localDateKey();
  const [period, setPeriod] = useState('week');
  const [anchor, setAnchor] = useState(today);

  const { data: loaded, error, loading, reload } = useAsync(() => getOverview(period, anchor, today), [period, anchor]);
  const { data: recentDays } = useAsync(() => getMealSummary(addDays(today, -45), today), [today]);
  const streak = recentDays ? loggingStreak(recentDays, today) : 0;
  const data = loaded && loaded.period === period && loaded.from <= anchor && anchor <= loaded.to ? loaded : null; // never show another period's numbers
  const label = data ? (period === 'week' ? `${formatShortDate(data.from)} to ${formatShortDate(data.to)}` : formatMonth(anchor)) : '';
  const tick = period === 'week' ? weekdayInitial : (date) => String(Number(date.slice(8)));
  const so = (d) => (d.daysElapsed < d.daysInPeriod ? ' so far' : '');

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">Your progress</p>
          <h1 className="mt-1 font-display text-4xl font-normal leading-[1.08] text-ink sm:text-5xl">Small steps. Big changes.</h1>
          <p className="mt-2 max-w-xl text-base text-muted">Built only from what you have logged. Days without entries are left blank, not counted as zero.</p>
        </div>
        {streak >= 1 && (
          <p className="flex items-center gap-3 rounded-xl bg-brand-900 px-4 py-3 text-cream">
            <Flame className="h-5 w-5 text-accent" aria-hidden="true" />
            <span className="text-sm">Logging streak</span>
            <strong className="font-display text-2xl font-normal leading-none tabular">{streak} {streak === 1 ? 'day' : 'days'}</strong>
          </p>
        )}
      </header>
      <ProgressTabs />

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-full bg-brand-100 p-1" role="group" aria-label="Period">
          {['week', 'month'].map((p) => (
            <button key={p} type="button" aria-pressed={period === p} onClick={() => { setPeriod(p); setAnchor(today); }}
              className={`min-h-[40px] rounded-full px-5 text-sm font-medium transition-colors ${period === p ? 'bg-brand-800 text-cream' : 'text-brand-900 hover:bg-brand-50'}`}>{p === 'week' ? 'Weekly' : 'Monthly'}</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="secondary" size="sm" aria-label={`Previous ${period}`} onClick={() => setAnchor(shiftPeriod(anchor, period, -1))}><ChevronLeft className="h-4 w-4" aria-hidden="true" /></Button>
          <p className="min-w-36 text-center text-sm font-semibold text-ink" aria-live="polite">{label || '...'}</p>
          <Button variant="secondary" size="sm" aria-label={`Next ${period}`} disabled={!data || data.to >= today} onClick={() => setAnchor(shiftPeriod(anchor, period, 1))}><ChevronRight className="h-4 w-4" aria-hidden="true" /></Button>
        </div>
      </div>

      {loading && !data && <div role="status" aria-label="Loading progress" className="space-y-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-64 w-full" /></div>}
      {error && <Card><EmptyState title="Could not load your progress" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-6">
          <Card as="section" aria-labelledby="nut-title">
            <h2 id="nut-title" className="text-xl font-medium text-ink">Food</h2>
            <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Stat label="Days with food logged" value={`${data.nutrition.daysLogged} of ${data.daysElapsed}`} note={so(data).trim() && 'days so far'} />
              <Stat label="Average calories" value={data.nutrition.avgCalories === null ? '-' : `${data.nutrition.avgCalories.toLocaleString()} kcal`} note="on days you logged" />
              <Stat label="Calorie target" value={data.nutrition.targetCalories === null ? 'Not set' : `${data.nutrition.targetCalories.toLocaleString()} kcal`} />
            </dl>
          </Card>
          <ChartFrame
            title="Calories per day"
            summary={data.nutrition.daysLogged ? `${data.nutrition.daysLogged} ${data.nutrition.daysLogged === 1 ? 'day' : 'days'} logged, averaging ${data.nutrition.avgCalories} kcal. The amber line is your target.` : 'Nothing logged in this period.'}
            columns={['Date', 'Calories', 'Target']} rows={data.days.map((d) => [d.date, d.calories, d.targetCalories])}
          >
            <DailyBars data={data.days.map((d) => ({ date: d.date, value: d.calories, target: d.targetCalories }))} tick={tick} valueLabel="Calories" targetLabel="Target" unit="kcal" />
          </ChartFrame>
            </div>
            <div className="space-y-6">
          <Card as="section" aria-labelledby="water-title">
            <h2 id="water-title" className="text-xl font-medium text-ink">Water</h2>
            <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Stat label="Days with water logged" value={`${data.hydration.daysLogged} of ${data.daysElapsed}`} />
              <Stat label="Days at your target" value={String(data.hydration.daysTargetMet)} />
              <Stat label="Average" value={data.hydration.avgMl === null ? '-' : formatVolume(data.hydration.avgMl, volume)} note="on days you logged" />
            </dl>
          </Card>
          <ChartFrame
            title={`Water per day (${volumeLabel(volume)})`}
            summary={data.hydration.daysLogged ? `${data.hydration.daysLogged} ${data.hydration.daysLogged === 1 ? 'day' : 'days'} logged; the target was reached on ${data.hydration.daysTargetMet}.` : 'Nothing logged in this period.'}
            columns={['Date', `Water (${volumeLabel(volume)})`, 'Target']} rows={data.days.map((d) => [d.date, d.waterMl === null ? null : mlToUnit(d.waterMl, volume), mlToUnit(d.targetWaterMl, volume)])}
          >
            <DailyBars data={data.days.map((d) => ({ date: d.date, value: d.waterMl === null ? null : mlToUnit(d.waterMl, volume), target: mlToUnit(d.targetWaterMl, volume) }))} tick={tick} valueLabel="Water" targetLabel="Target" unit={volumeLabel(volume)} />
          </ChartFrame>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card as="section" aria-labelledby="train-title">
            <h2 id="train-title" className="text-xl font-medium text-ink">Workouts</h2>
            {data.workouts.sessions === 0 ? <p className="mt-3 text-sm text-muted">No completed workouts in this period.</p> : (
              <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
                <Stat label="Workouts" value={String(data.workouts.sessions)} note={`on ${data.workouts.daysTrained} ${data.workouts.daysTrained === 1 ? 'day' : 'days'}`} />
                <Stat label="Sets" value={String(data.workouts.sets)} />
                <Stat label="Weight lifted" value={data.workouts.volumeKg > 0 ? formatWeight(data.workouts.volumeKg, prefs.weightUnit) : '-'} />
                <Stat label="Time" value={formatDuration(data.workouts.durationSeconds)} />
              </dl>
            )}
          </Card>

          <Card as="section" aria-labelledby="meas-title">
            <h2 id="meas-title" className="text-xl font-medium text-ink">Measurements</h2>
            {data.measurements.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Nothing measured in this period. Measurements are optional. <Link to="/progress/measurements" className="font-medium text-brand-700 underline underline-offset-2">Log one</Link></p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {data.measurements.map((m) => (
                  <li key={m.metric} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                    <span className="font-medium text-ink">{METRIC_LABELS[m.metric]}</span>
                    <span className="text-muted">{formatMetric(m.metric, m.last.value, prefs)} on {formatShortDate(m.last.date)}{m.change !== null && ` · ${formatChange(m.metric, m.change, prefs)} since ${formatShortDate(m.first.date)}`}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          </div>

          <details className="rounded-2xl border border-line bg-card px-5 py-4 text-sm">
            <summary className="cursor-pointer font-medium text-ink">How is this calculated?</summary>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
              <li>Weeks run Monday to Sunday; months are calendar months.</li>
              <li>A day counts as "logged" if it has at least one food entry (or one water entry). It says nothing about how much you ate or drank.</li>
              <li>Averages use only the days you logged, so skipped days never pull them down.</li>
              <li>"Days at your target" compares each day's water total with the target that applied on that day.</li>
              <li>Workouts count completed sessions only. Charts leave days without data blank.</li>
            </ul>
          </details>
        </>
      )}
    </div>
  );
}
