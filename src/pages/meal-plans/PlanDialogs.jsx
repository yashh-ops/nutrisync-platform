import { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { updatePlan, updatePlanItem } from '../../services/mealPlanService.js';
import { formatDayLabel, isDateKey } from '../../utils/dates.js';

// Both dialogs use the native <dialog> element: focus is trapped and Escape closes them.
function useDialog(open) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return ref;
}

const dialogClass = 'w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-card p-6 shadow-soft backdrop:bg-ink/40';

export function PlanDialog({ plan, open, onClose, onSaved }) {
  const ref = useDialog(open);
  const titleId = useId();
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [error, setError] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) { setName(plan.name); setStartDate(plan.startDate); setError({}); }
  }, [open, plan]);

  async function save(event) {
    event.preventDefault();
    const issues = {};
    if (name.trim().length < 2) issues.name = 'Enter a name (at least 2 characters).';
    if (!isDateKey(startDate)) issues.startDate = 'Choose a start date.';
    setError(issues);
    if (Object.keys(issues).length > 0) return;
    setSaving(true);
    try {
      await updatePlan(plan.id, { name: name.trim(), startDate });
      toast.success('Plan updated');
      onSaved();
    } catch (err) {
      setError({ form: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); if (!saving) onClose(); }} className={dialogClass}>
      <h2 id={titleId} className="text-xl font-medium text-ink">Edit plan</h2>
      <form onSubmit={save} noValidate className="mt-4 space-y-4">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} error={error.name} />
        <Input label="Starts on" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} error={error.startDate} hint="Changing the start date moves every meal by the same number of days." />
        {error.form && <p role="alert" className="text-sm text-danger">{error.form}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving}>Save</Button>
        </div>
      </form>
    </dialog>
  );
}

export function ItemDialog({ planId, dates, item, onClose, onSaved }) {
  const ref = useDialog(Boolean(item));
  const titleId = useId();
  const [servings, setServings] = useState('');
  const [mealType, setMealType] = useState('lunch');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item) { setServings(String(item.servings)); setMealType(item.mealType); setDate(item.date); setError(''); }
  }, [item]);

  async function save(event) {
    event.preventDefault();
    const count = Number(servings);
    if (servings === '' || !(count >= 0.25 && count <= 50)) { setError('Enter a number from 0.25 to 50.'); return; }
    setSaving(true);
    try {
      await updatePlanItem(planId, item.id, { servings: count, mealType, date });
      toast.success('Meal updated');
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); if (!saving) onClose(); }} className={dialogClass}>
      <h2 id={titleId} className="text-xl font-medium text-ink">Edit {item?.recipe.name}</h2>
      <form onSubmit={save} noValidate className="mt-4 space-y-4">
        <Input label="Servings you will eat" type="number" step="any" inputMode="decimal" value={servings} onChange={(e) => setServings(e.target.value)} error={error} />
        <Select label="Meal" value={mealType} onChange={(e) => setMealType(e.target.value)} options={MEAL_ORDER.map((m) => ({ value: m, label: MEAL_LABELS[m] }))} />
        <Select label="Day" value={date} onChange={(e) => setDate(e.target.value)} options={dates.map((d) => ({ value: d, label: formatDayLabel(d) }))} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving}>Save</Button>
        </div>
      </form>
    </dialog>
  );
}
