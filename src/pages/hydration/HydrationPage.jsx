import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import DayNav from '../../components/common/DayNav.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { ProgressRing } from '../../components/ui/ProgressRing.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { QUICK_ADD, VOLUME_UNIT_OPTIONS } from '../../constants/hydration.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { addWater, deleteWater, getHydrationDay, getHydrationSummary, saveHydrationTarget } from '../../services/hydrationService.js';
import { saveProfile } from '../../services/profileService.js';
import { addDays, formatDayLabel, isDateKey, localDateKey } from '../../utils/dates.js';
import { usePublicSettings } from '../../hooks/usePublicSettings.js';
import { availableUnitOptions, formatVolume, mlToUnit, unitToMl, volumeLabel } from '../../utils/units.js';
import EditDialog from './EditDialog.jsx';

const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function HydrationPage() {
  const { user, updateUser } = useAuth();
  const unit = user.preferences?.volumeUnit ?? 'ml';
  const { settings } = usePublicSettings();
  const [params, setParams] = useSearchParams();
  const today = localDateKey();
  const date = isDateKey(params.get('date')) ? params.get('date') : today;
  const goTo = (next) => setParams(next === today ? {} : { date: next });

  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);
  const day = useAsync(() => getHydrationDay(date), [date, version]);
  const history = useAsync(() => getHydrationSummary(addDays(today, -6), today), [today, version]);

  const [adding, setAdding] = useState(false);
  const [custom, setCustom] = useState('');
  const [customError, setCustomError] = useState('');
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [targetInput, setTargetInput] = useState('');
  const [targetError, setTargetError] = useState('');
  const [savingTarget, setSavingTarget] = useState(false);

  async function add(ml) {
    setAdding(true);
    try {
      await addWater(date, ml);
      toast.success(`Added ${formatVolume(ml, unit)}`);
      refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setAdding(false);
    }
  }

  function addCustom(event) {
    event.preventDefault();
    const ml = unitToMl(Number(custom), unit);
    if (custom === '' || !(ml >= 10 && ml <= 5000)) {
      setCustomError(`Enter between ${mlToUnit(10, unit)} and ${mlToUnit(5000, unit)} ${volumeLabel(unit)}.`);
      return;
    }
    setCustomError('');
    setCustom('');
    add(ml);
  }

  async function confirmRemove() {
    setBusy(true);
    try {
      await deleteWater(removing.id);
      toast.success('Entry removed');
      setRemoving(null);
      refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveTarget(event) {
    event.preventDefault();
    const ml = unitToMl(Number(targetInput), unit);
    if (targetInput === '' || !(ml >= 500 && ml <= 10000)) {
      setTargetError(`Enter between ${mlToUnit(500, unit)} and ${mlToUnit(10000, unit)} ${volumeLabel(unit)}.`);
      return;
    }
    setTargetError('');
    setSavingTarget(true);
    try {
      await saveHydrationTarget(ml, today);
      toast.success('Daily target saved. It applies from today.');
      setTargetInput('');
      refresh();
    } catch (error) {
      setTargetError(error.message);
    } finally {
      setSavingTarget(false);
    }
  }

  async function changeUnit(event) {
    try {
      const response = await saveProfile({ preferences: { volumeUnit: event.target.value } });
      updateUser(response.user);
    } catch (error) {
      toast.error(error.message);
    }
  }

  const d = day.data?.date === date ? day.data : null; // never show another day's numbers under this date
  const historyByDate = new Map((history.data ?? []).map((row) => [row.date, row]));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-ink">Hydration</h1>
        <p className="mt-1 text-sm text-muted">Log what you drink and see how the day is going.</p>
      </div>

      <DayNav date={date} onChange={goTo} />

      {day.loading && !d && !day.error && <div role="status" aria-label="Loading hydration"><Skeleton className="h-40 w-full" /></div>}
      {day.error && <Card><EmptyState title="Could not load this day" description={day.error.message}><Button onClick={day.reload}>Try again</Button></EmptyState></Card>}

      {d && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card as="section" aria-labelledby="water-title">
            <h2 id="water-title" className="text-xl font-medium text-ink">Water</h2>
            <div className="mt-4 flex flex-wrap items-center gap-6">
              <ProgressRing value={d.totalMl} max={d.target.ml} label={`Water drunk: ${formatVolume(d.totalMl, unit)} of ${formatVolume(d.target.ml, unit)}`} over={d.progress.remainingMl < 0}>
                <span className="text-2xl font-bold tabular text-ink">{mlToUnit(d.totalMl, unit).toLocaleString()}</span>
                <span className="text-xs text-muted">of {formatVolume(d.target.ml, unit)}</span>
              </ProgressRing>
              <div className="min-w-[11rem] flex-1">
                <p className="text-sm text-muted">
                  {d.progress.remainingMl >= 0 ? `${formatVolume(d.progress.remainingMl, unit)} to go` : `${formatVolume(Math.abs(d.progress.remainingMl), unit)} above your target`}
                  {d.target.isDefault && ' (default target, you can change it below)'}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Quick add">
                  {QUICK_ADD[unit].map((amount) => (
                    <Button key={amount} variant="secondary" size="sm" disabled={adding} onClick={() => add(unitToMl(amount, unit))}>+ {amount} {volumeLabel(unit)}</Button>
                  ))}
                </div>
              </div>
            </div>
            <form onSubmit={addCustom} noValidate className="mt-5 flex items-start gap-2">
              <Input label={`Other amount (${volumeLabel(unit)})`} type="number" step="any" inputMode="decimal" value={custom} onChange={(e) => setCustom(e.target.value)} error={customError} className="flex-1" />
              <Button type="submit" variant="secondary" className="mt-7" disabled={adding}>Add</Button>
            </form>
          </Card>

          <Card as="section" aria-labelledby="history-title">
            <h2 id="history-title" className="text-xl font-medium text-ink">Last 7 days</h2>
            {history.error && <p className="mt-3 text-sm text-danger">Could not load history. <button type="button" className="font-medium underline" onClick={history.reload}>Try again</button></p>}
            {history.data && (
              <ul className="mt-4 flex h-44 items-end justify-between gap-2">
                {Array.from({ length: 7 }, (_, i) => addDays(today, -(6 - i))).map((key) => {
                  const row = historyByDate.get(key);
                  const height = row && row.targetMl > 0 ? Math.max(4, Math.min(100, (row.totalMl / row.targetMl) * 100)) : 0;
                  return (
                    <li key={key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                      <button type="button" onClick={() => goTo(key)} aria-label={row ? `${formatDayLabel(key)}: ${formatVolume(row.totalMl, unit)}, ${row.percent}% of target. Open this day.` : `${formatDayLabel(key)}: no entries. Open this day.`}
                        className="flex h-full w-full flex-col justify-end rounded-md hover:bg-brand-50">
                        <span className={`block w-full rounded-t-md ${row ? (row.totalMl > row.targetMl ? 'bg-accent' : 'bg-brand-600') : 'bg-brand-100'}`} style={{ height: row ? `${height}%` : '4px' }} />
                      </button>
                      <span className={`text-[11px] ${key === date ? 'font-semibold text-ink' : 'text-muted'}`}>{new Date(`${key}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' })}</span>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted">Each bar is that day's water as a share of its target. Amber means above the target.</p>
          </Card>
          </div>

          <Card as="section" aria-labelledby="entries-title">
            <h2 id="entries-title" className="text-xl font-medium text-ink">Entries</h2>
            {d.entries.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Nothing logged for this day.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {d.entries.map((entry) => (
                  <li key={entry.id} className="flex items-center gap-3 py-3">
                    <p className="w-16 text-sm text-muted">{time(entry.loggedAt)}</p>
                    <p className="flex-1 text-sm font-medium text-ink">{formatVolume(entry.amountMl, unit)}</p>
                    <button type="button" onClick={() => setEditing(entry)} aria-label={`Edit ${formatVolume(entry.amountMl, unit)} entry`} className="rounded-full p-2 text-muted hover:bg-brand-50"><Pencil className="h-4 w-4" aria-hidden="true" /></button>
                    <button type="button" onClick={() => setRemoving(entry)} aria-label={`Remove ${formatVolume(entry.amountMl, unit)} entry`} className="rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger-dark"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}

      <Card as="section" aria-labelledby="settings-title">
        <h2 id="settings-title" className="text-xl font-medium text-ink">Daily target and units</h2>
        <p className="mt-1 text-sm text-muted">A new target applies from today. Earlier days keep the target they had.</p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Show amounts in" value={unit} onChange={changeUnit} options={availableUnitOptions(VOLUME_UNIT_OPTIONS, unit, settings)} />
          <form onSubmit={saveTarget} noValidate className="flex items-start gap-2">
            <Input
              label={`New daily target (${volumeLabel(unit)})`} type="number" step="any" inputMode="decimal"
              value={targetInput} onChange={(e) => setTargetInput(e.target.value)} error={targetError}
              hint={d ? `Currently ${formatVolume(d.target.ml, unit)}` : undefined} className="flex-1"
            />
            <Button type="submit" className="mt-7" loading={savingTarget}>Save</Button>
          </form>
        </div>
      </Card>

      <EditDialog entry={editing} unit={unit} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      <ConfirmDialog
        open={Boolean(removing)}
        title="Remove this entry?"
        message={removing ? `${formatVolume(removing.amountMl, unit)} logged at ${time(removing.loggedAt)} will be removed.` : ''}
        confirmLabel="Remove"
        loading={busy}
        onConfirm={confirmRemove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}
