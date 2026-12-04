import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import DayNav from '../../components/common/DayNav.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { addEntry, deleteEntry, getDay } from '../../services/mealService.js';
import { bumpFoodLog } from '../../hooks/useFoodLog.js';
import { addDays, isDateKey, localDateKey } from '../../utils/dates.js';
import DailySummary from './DailySummary.jsx';
import EntryDialog from './EntryDialog.jsx';

const amountText = (e) => (e.servingLabel ? `${e.servingCount} × ${e.servingLabel} (${e.quantity} ${e.baseUnit})` : `${e.quantity} ${e.baseUnit}`);

export default function DiaryPage() {
  const [params, setParams] = useSearchParams();
  const today = localDateKey();
  const date = isDateKey(params.get('date')) ? params.get('date') : today;
  const { data: loaded, error, loading, reload } = useAsync(() => getDay(date), [date]);
  const data = loaded?.date === date ? loaded : null; // never show another day's numbers under this date

  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const [copying, setCopying] = useState('');

  // Copies what was eaten for this meal the day before (same amounts), so a repeated breakfast takes one tap.
  async function copyYesterday(type) {
    setCopying(type);
    try {
      const before = await getDay(addDays(date, -1));
      const entries = before.meals[type].entries;
      if (entries.length === 0) {
        toast(`Nothing was logged for ${MEAL_LABELS[type].toLowerCase()} the day before.`);
        return;
      }
      for (const entry of entries) await addEntry({ date, mealType: type, foodId: entry.foodId, quantity: entry.quantity });
      bumpFoodLog();
      toast.success(`Copied ${entries.length} ${entries.length === 1 ? 'item' : 'items'} from the day before`);
      reload();
    } catch (err) {
      toast.error(err.message);
      reload(); // some items may already have been copied
    } finally {
      setCopying('');
    }
  }

  const goTo = (next) => setParams(next === today ? {} : { date: next });

  async function confirmRemove() {
    setBusy(true);
    try {
      await deleteEntry(removing.id);
      toast.success('Removed from your diary');
      setRemoving(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader tone="compact" eyebrow="Food diary" title="What you ate" description="Meal by meal, from what you saved." />

      <DayNav date={date} onChange={goTo} />

      {loading && !data && <div className="space-y-4" role="status" aria-label="Loading your diary"><Skeleton className="h-48 w-full" /><Skeleton className="h-32 w-full" /></div>}
      {error && <Card><EmptyState title="Could not load your diary" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}

      {data && (
        <>
          <DailySummary day={data} />
          {MEAL_ORDER.map((type) => {
            const meal = data.meals[type];
            return (
              <Card as="section" key={type} aria-labelledby={`meal-${type}`}>
                <div className="flex items-center justify-between gap-3">
                  <h2 id={`meal-${type}`} className="text-base font-semibold text-ink">
                    {MEAL_LABELS[type]} <span className="text-sm font-normal text-muted">{meal.totals.calories > 0 && `· ${meal.totals.calories} kcal`}</span>
                  </h2>
                  <Link to={`/foods?meal=${type}&date=${date}&focus=1`} className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-line px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50">
                    <Plus className="h-4 w-4" aria-hidden="true" /> Add food
                  </Link>
                </div>

                {meal.entries.length === 0 ? (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <p className="text-sm text-muted">Nothing logged.</p>
                    <Button size="sm" variant="secondary" onClick={() => copyYesterday(type)} loading={copying === type} disabled={copying !== ''}>Copy from the day before</Button>
                  </div>
                ) : (
                  <ul className="mt-3 divide-y divide-line">
                    {meal.entries.map((entry) => (
                      <li key={entry.id} className="flex items-center gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">{entry.foodName}</p>
                          <p className="text-xs text-muted">{amountText(entry)}</p>
                          <p className="text-xs text-muted">P {entry.nutrition.proteinG} g · C {entry.nutrition.carbsG} g · F {entry.nutrition.fatG} g</p>
                        </div>
                        <p className="text-sm font-semibold text-ink">{entry.nutrition.calories} kcal</p>
                        <button type="button" onClick={() => setEditing(entry)} aria-label={`Edit ${entry.foodName}`} className="rounded-full p-2 text-muted hover:bg-brand-50"><Pencil className="h-4 w-4" aria-hidden="true" /></button>
                        <button type="button" onClick={() => setRemoving(entry)} aria-label={`Remove ${entry.foodName}`} className="rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger-dark"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
        </>
      )}

      <EntryDialog entry={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />
      <ConfirmDialog
        open={Boolean(removing)}
        title="Remove this entry?"
        message={`"${removing?.foodName}" will be removed from ${removing ? MEAL_LABELS[removing.mealType].toLowerCase() : 'your diary'}.`}
        confirmLabel="Remove"
        loading={busy}
        onConfirm={confirmRemove}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}
