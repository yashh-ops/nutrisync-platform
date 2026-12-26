import { Target } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { ProgressBar } from '../../components/ui/ProgressBar.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { createGoal, deleteGoal, listGoals, updateGoal } from '../../services/progressService.js';
import { formatShortDate, localDateKey } from '../../utils/dates.js';
import { METRIC_LABELS, displayLimits, formatChange, formatMetric, toDisplay, toStored, unitFor } from '../../utils/measurements.js';
import { GOAL_TARGET_MAX, GOAL_TYPE_OPTIONS, RATE_UNIT_WORD, goalTitle } from './goalText.js';
import ProgressTabs from './ProgressTabs.jsx';

function WeekStrip({ weeks }) {
  if (weeks.length === 0) return null;
  return (
    <ul className="mt-3 flex gap-1.5" aria-label="Recent weeks">
      {weeks.map((w) => (
        <li key={w.weekStart} className={`h-5 w-5 rounded ${w.met ? 'bg-brand-600' : 'bg-brand-100 ring-1 ring-line'}`}>
          <span className="sr-only">Week of {formatShortDate(w.weekStart)}: {w.count} ({w.met ? 'goal reached' : 'goal not reached'})</span>
        </li>
      ))}
    </ul>
  );
}

function GoalCard({ goal, prefs, onEdit, onArchive, onDelete }) {
  const p = goal.progress;
  const archived = goal.status === 'archived';
  return (
    <Card as="li" className="list-none">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-xl font-medium text-ink">{goalTitle(goal, prefs)}</h2>
        <div className="flex flex-wrap gap-2">
          {!archived && <Button variant="secondary" size="sm" onClick={onEdit}>Change target</Button>}
          <Button variant="ghost" size="sm" onClick={onArchive}>{archived ? 'Reactivate' : 'Archive'}</Button>
          <Button variant="ghost" size="sm" onClick={onDelete}>Delete</Button>
        </div>
      </div>

      {goal.type === 'measurement_target' ? (
        <div className="mt-3">
          <p className="text-sm text-ink">{formatMetric(goal.metric, p.currentValue, prefs)} now · target {formatMetric(goal.metric, goal.target, prefs)}</p>
          <div className="mt-2"><ProgressBar value={p.percent} max={100} label={`${METRIC_LABELS[goal.metric]} goal progress`} /></div>
          <p className="mt-2 text-sm text-muted">
            {p.reached ? 'You have reached this target.' : `${p.percent}% of the way from ${formatMetric(goal.metric, goal.startValue, prefs)}.`}
            {p.change !== 0 && ` Change since you started: ${formatChange(goal.metric, p.change, prefs)}.`}
            {p.latestDate && ` Last measured ${formatShortDate(p.latestDate)}.`}
          </p>
        </div>
      ) : (
        <div className="mt-3">
          <p className="text-sm text-ink">
            This week: {p.current.count} of {p.current.target} {RATE_UNIT_WORD[goal.type]}
            <span className="text-muted">{p.current.met ? ' · reached' : p.current.daysLeft > 0 ? ` · ${p.current.daysLeft} ${p.current.daysLeft === 1 ? 'day' : 'days'} left` : ' · last day'}</span>
          </p>
          <div className="mt-2"><ProgressBar value={Math.min(p.current.count, p.current.target)} max={p.current.target} label="This week's progress" /></div>
          <WeekStrip weeks={p.completedWeeks.slice(-8)} />
          <p className="mt-2 text-sm text-muted">
            {p.weeksTracked === 0
              ? 'Your first full week will show up here after Sunday.'
              : `${p.weeksMet} of the last ${p.weeksTracked} ${p.weeksTracked === 1 ? 'week' : 'weeks'} reached.${p.streak.current > 0 ? ` ${p.streak.current} in a row now` : ''}${p.streak.best > 0 ? ` (best ${p.streak.best}).` : ''}`}
          </p>
        </div>
      )}
    </Card>
  );
}

function TargetDialog({ goal, prefs, onClose, onSaved }) {
  const ref = useRef(null);
  const titleId = useId();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const measurement = goal?.type === 'measurement_target';

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (goal) {
      setValue(String(measurement ? toDisplay(goal.metric, goal.target, prefs) : goal.target));
      setError('');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) dialog.close();
  }, [goal, measurement, prefs]);

  async function save(event) {
    event.preventDefault();
    const n = Number(value);
    const [min, max] = measurement ? displayLimits(goal.metric, prefs) : [1, GOAL_TARGET_MAX[goal.type]];
    if (value === '' || Number.isNaN(n) || n < min || n > max || (!measurement && !Number.isInteger(n))) { setError(`Enter ${measurement ? 'a value' : 'a whole number'} from ${min} to ${max}.`); return; }
    setSaving(true);
    try {
      await updateGoal(goal.id, { target: measurement ? toStored(goal.metric, n, prefs) : n });
      toast.success('Target updated');
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); if (!saving) onClose(); }} className="w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-card p-6 shadow-soft backdrop:bg-ink/40">
      <h2 id={titleId} className="text-xl font-medium text-ink">Change target</h2>
      <form onSubmit={save} noValidate className="mt-4 space-y-4">
        <Input label={measurement ? `Target (${unitFor(goal.metric, prefs)})` : 'Target per week'} type="number" step="any" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} error={error} />
        <div className="flex justify-end gap-3"><Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button><Button type="submit" loading={saving}>Save</Button></div>
      </form>
    </dialog>
  );
}

function GoalForm({ prefs, today, onCreated }) {
  const [type, setType] = useState('nutrition_days');
  const [metric, setMetric] = useState('weight');
  const [target, setTarget] = useState('');
  const [error, setError] = useState('');
  const [needsMeasurement, setNeedsMeasurement] = useState(false);
  const [saving, setSaving] = useState(false);
  const measurement = type === 'measurement_target';

  async function submit(event) {
    event.preventDefault();
    setNeedsMeasurement(false);
    const n = Number(target);
    const [min, max] = measurement ? displayLimits(metric, prefs) : [1, GOAL_TARGET_MAX[type]];
    if (target === '' || Number.isNaN(n) || n < min || n > max || (!measurement && !Number.isInteger(n))) { setError(`Enter ${measurement ? 'a value' : 'a whole number'} from ${min} to ${max}.`); return; }
    setError('');
    setSaving(true);
    try {
      await createGoal(measurement ? { type, metric, target: toStored(metric, n, prefs), today } : { type, target: n, today });
      toast.success('Goal added');
      setTarget('');
      onCreated();
    } catch (err) {
      if (err.code === 'NO_MEASUREMENT') setNeedsMeasurement(true);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="new-goal-title">
      <h2 id="new-goal-title" className="text-xl font-medium text-ink">Add a goal</h2>
      <form onSubmit={submit} noValidate className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select label="I want to" value={type} onChange={(e) => { setType(e.target.value); setError(''); setNeedsMeasurement(false); }} options={GOAL_TYPE_OPTIONS} className="sm:col-span-2" />
        {measurement && <Select label="Measure" value={metric} onChange={(e) => setMetric(e.target.value)} options={Object.entries(METRIC_LABELS).map(([value, label]) => ({ value, label }))} />}
        <Input label={measurement ? `Target (${unitFor(metric, prefs)})` : type === 'workouts_per_week' ? 'Workouts per week' : 'Days per week'} type="number" step="any" inputMode="decimal"
          value={target} onChange={(e) => setTarget(e.target.value)} error={error}
          hint={measurement ? 'You start from your latest logged value.' : 'Weeks run Monday to Sunday. Missing a week just starts a new count.'} />
        <div className="sm:col-span-2"><Button type="submit" loading={saving}>Add goal</Button></div>
      </form>
      {needsMeasurement && <p className="mt-3 text-sm text-muted"><Link to="/progress/measurements" className="font-medium text-brand-700 underline underline-offset-2">Log a measurement</Link> first, then add the goal.</p>}
    </Card>
  );
}

export default function GoalsPage() {
  const { user } = useAuth();
  const prefs = user.preferences ?? {};
  const today = localDateKey();
  const [showArchived, setShowArchived] = useState(false);
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);
  const { data, error, loading, reload } = useAsync(() => listGoals(showArchived ? 'archived' : 'active', today), [showArchived, version]);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  async function toggleArchive(goal) {
    try {
      await updateGoal(goal.id, { status: goal.status === 'active' ? 'archived' : 'active' });
      toast.success(goal.status === 'active' ? 'Goal archived' : 'Goal reactivated');
      refresh();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await deleteGoal(deleting.id);
      toast.success('Goal deleted');
      setDeleting(null);
      refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-ink">Progress</h1>
        <p className="mt-1 text-sm text-muted">Goals are measured against what you log. A quiet week is not a failure, it just starts a new count.</p>
      </div>
      <ProgressTabs />

      {!showArchived && <GoalForm prefs={prefs} today={today} onCreated={refresh} />}

      <section aria-labelledby="goals-title">
        <div className="flex items-center justify-between gap-3">
          <h2 id="goals-title" className="text-xl font-medium text-ink">{showArchived ? 'Archived goals' : 'Your goals'}</h2>
          <Button variant="ghost" size="sm" onClick={() => setShowArchived((v) => !v)}>{showArchived ? 'Show active goals' : 'Show archived goals'}</Button>
        </div>
        {loading && !data && <div className="mt-3 space-y-3" role="status" aria-label="Loading goals"><Skeleton className="h-28 w-full" /><Skeleton className="h-28 w-full" /></div>}
        {error && <Card className="mt-3"><EmptyState title="Could not load your goals" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
        {data && data.length === 0 && <Card className="mt-3"><EmptyState icon={Target} title={showArchived ? 'No archived goals' : 'No goals yet'} description={showArchived ? '' : 'Add one above. Goals are optional.'} /></Card>}
        {data && data.length > 0 && (
          <ul className="mt-3 space-y-3">
            {data.map((goal) => <GoalCard key={goal.id} goal={goal} prefs={prefs} onEdit={() => setEditing(goal)} onArchive={() => toggleArchive(goal)} onDelete={() => setDeleting(goal)} />)}
          </ul>
        )}
      </section>

      <TargetDialog goal={editing} prefs={prefs} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      <ConfirmDialog open={Boolean(deleting)} title="Delete this goal?" confirmLabel="Delete" loading={busy}
        message="The goal will be removed. Your logged food, water, workouts and measurements are not affected."
        onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </div>
  );
}
