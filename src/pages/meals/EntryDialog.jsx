import { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { MEAL_OPTIONS } from '../../constants/meals.js';
import { updateEntry } from '../../services/mealService.js';

// Edit the amount (or serving count) and the meal of one diary entry. Native <dialog> for focus and Escape handling.
export default function EntryDialog({ entry, onClose, onSaved }) {
  const ref = useRef(null);
  const titleId = useId();
  const byServing = Boolean(entry?.servingAmount);
  const [value, setValue] = useState('');
  const [mealType, setMealType] = useState('lunch');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (entry) {
      setValue(String(byServing ? entry.servingCount : entry.quantity));
      setMealType(entry.mealType);
      setError('');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) dialog.close();
  }, [entry, byServing]);

  async function save(event) {
    event.preventDefault();
    const number = Number(value);
    const [min, max] = byServing ? [0.25, 50] : [0.1, 10000];
    if (value === '' || !(number >= min && number <= max)) {
      setError(`Enter a number from ${min} to ${max}.`);
      return;
    }
    setSaving(true);
    try {
      await updateEntry(entry.id, { ...(byServing ? { count: number } : { quantity: number }), mealType });
      toast.success('Entry updated');
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}
      className="w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-card p-6 shadow-soft backdrop:bg-ink/40"
    >
      <h2 id={titleId} className="text-xl font-medium text-ink">Edit {entry?.foodName}</h2>
      <form onSubmit={save} noValidate className="mt-4 space-y-4">
        <Input
          label={byServing ? `Number of servings (${entry?.servingLabel})` : `Amount (${entry?.baseUnit})`}
          type="number" step="any" inputMode="decimal" value={value}
          onChange={(e) => setValue(e.target.value)} error={error}
        />
        <Select label="Meal" value={mealType} onChange={(e) => setMealType(e.target.value)} options={MEAL_OPTIONS} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving}>Save</Button>
        </div>
      </form>
    </dialog>
  );
}
