import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import ChartFrame from '../../components/charts/ChartFrame.jsx';
import TrendLine from '../../components/charts/TrendLine.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { deleteMeasurement, latestMeasurements, listMeasurements, saveMeasurement } from '../../services/progressService.js';
import { addDays, formatDayLabel, isDateKey, localDateKey } from '../../utils/dates.js';
import { METRIC_LABELS, displayLimits, formatMetric, toDisplay, toStored, unitFor } from '../../utils/measurements.js';
import ProgressTabs from './ProgressTabs.jsx';

const METRIC_OPTIONS = Object.entries(METRIC_LABELS).map(([value, label]) => ({ value, label }));

export default function MeasurementsPage() {
  const { user } = useAuth();
  const prefs = user.preferences ?? {};
  const today = localDateKey();
  const [metric, setMetric] = useState('weight');
  const [date, setDate] = useState(today);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const refresh = () => setVersion((v) => v + 1);

  const latest = useAsync(() => latestMeasurements(), [version]);
  const history = useAsync(() => listMeasurements({ metric, from: addDays(today, -179), to: today }), [metric, version]);
  const unit = unitFor(metric, prefs);

  async function save(event) {
    event.preventDefault();
    const n = Number(value);
    const [min, max] = displayLimits(metric, prefs);
    if (value === '' || Number.isNaN(n) || n < min || n > max) { setError(`Enter a value from ${min} to ${max} ${unit}.`); return; }
    if (!isDateKey(date)) { setError('Choose a date.'); return; }
    setError('');
    setSaving(true);
    try {
      await saveMeasurement({ date, metric, value: toStored(metric, n, prefs) });
      toast.success('Measurement saved');
      setValue('');
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmRemove() {
    setBusy(true);
    try {
      await deleteMeasurement(removing.id);
      toast.success('Measurement deleted');
      setRemoving(null);
      refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  const points = history.data ?? [];
  const chartData = points.map((m) => ({ date: m.date, value: toDisplay(metric, m.value, prefs) }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-ink">Progress</h1>
        <p className="mt-1 text-sm text-muted">Measurements are optional. Only log what you want to track.</p>
      </div>
      <ProgressTabs />

      <Card as="section" aria-labelledby="log-title">
        <h2 id="log-title" className="text-xl font-medium text-ink">Log a measurement</h2>
        <form onSubmit={save} noValidate className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-start">
          <Select label="What" value={metric} onChange={(e) => { setMetric(e.target.value); setError(''); }} options={METRIC_OPTIONS} />
          <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Input label={`Value (${unit})`} type="number" step="any" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} error={error} />
          <div className="sm:col-span-3"><Button type="submit" loading={saving}>Save measurement</Button></div>
        </form>
        <p className="mt-3 text-xs text-muted">One value per measurement per day; saving again for the same day replaces it. Logging weight here does not change your profile weight. <Link to="/profile" className="underline underline-offset-2">Update your profile</Link> if you want your calorie target recalculated.</p>
      </Card>

      <Card as="section" aria-labelledby="latest-title">
        <h2 id="latest-title" className="text-xl font-medium text-ink">Latest values</h2>
        {latest.loading && !latest.data && <Skeleton className="mt-3 h-12 w-full" />}
        {latest.error && <p className="mt-3 text-sm text-danger">Could not load. <button type="button" onClick={latest.reload} className="font-medium underline">Try again</button></p>}
        {latest.data && latest.data.length === 0 && <p className="mt-3 text-sm text-muted">Nothing logged yet.</p>}
        {latest.data && latest.data.length > 0 && (
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {latest.data.map((m) => <div key={m.metric} className="rounded-xl bg-cream px-3 py-3"><dt className="text-xs text-muted">{METRIC_LABELS[m.metric]}</dt><dd className="text-lg font-bold text-ink">{formatMetric(m.metric, m.value, prefs)}</dd><dd className="text-xs text-muted">{formatDayLabel(m.date)}</dd></div>)}
          </dl>
        )}
      </Card>

      <section aria-labelledby="history-title" className="space-y-4">
        <h2 id="history-title" className="text-xl font-medium text-ink">{METRIC_LABELS[metric]} history (last 6 months)</h2>
        {history.loading && !history.data && <Skeleton className="h-64 w-full" />}
        {history.error && <Card><EmptyState title="Could not load history" description={history.error.message}><Button onClick={history.reload}>Try again</Button></EmptyState></Card>}
        {history.data && points.length === 0 && <Card><EmptyState title={`No ${METRIC_LABELS[metric].toLowerCase()} entries yet`} description="Log one above to start a chart." /></Card>}
        {history.data && points.length > 0 && (
          <>
            {points.length > 1 ? (
              <ChartFrame
                title={`${METRIC_LABELS[metric]} over time`}
                summary={`${points.length} entries, from ${formatMetric(metric, points[0].value, prefs)} on ${points[0].date} to ${formatMetric(metric, points.at(-1).value, prefs)} on ${points.at(-1).date}. Points are only shown on days you logged.`}
                columns={['Date', `${METRIC_LABELS[metric]} (${unit})`]} rows={chartData.map((p) => [p.date, p.value])}
              >
                <TrendLine data={chartData} valueLabel={METRIC_LABELS[metric]} unit={unit} />
              </ChartFrame>
            ) : <p className="text-sm text-muted">Add another entry on a different day to see a trend.</p>}
            <Card className="p-0">
              <ul className="divide-y divide-line">
                {[...points].reverse().map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                    <span className="text-ink">{formatDayLabel(m.date)}</span>
                    <span className="flex items-center gap-2"><span className="font-medium text-ink">{formatMetric(metric, m.value, prefs)}</span>
                      <button type="button" onClick={() => setRemoving(m)} aria-label={`Delete ${formatMetric(metric, m.value, prefs)} on ${m.date}`} className="rounded-full p-1.5 text-muted hover:bg-danger-soft hover:text-danger-dark"><Trash2 className="h-4 w-4" aria-hidden="true" /></button></span>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        )}
      </section>

      <ConfirmDialog open={Boolean(removing)} title="Delete this entry?" confirmLabel="Delete" loading={busy}
        message={removing ? `${formatMetric(metric, removing.value, prefs)} on ${removing.date} will be removed.` : ''}
        onConfirm={confirmRemove} onCancel={() => setRemoving(null)} />
    </div>
  );
}
