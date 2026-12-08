import { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { updateWater } from '../../services/hydrationService.js';
import { mlToUnit, unitToMl, volumeLabel } from '../../utils/units.js';

export default function EditDialog({ entry, unit, onClose, onSaved }) {
  const ref = useRef(null);
  const titleId = useId();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (entry) {
      setValue(String(mlToUnit(entry.amountMl, unit)));
      setError('');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) dialog.close();
  }, [entry, unit]);

  async function save(event) {
    event.preventDefault();
    const ml = unitToMl(Number(value), unit);
    if (value === '' || !(ml >= 10 && ml <= 5000)) {
      setError(`Enter between ${mlToUnit(10, unit)} and ${mlToUnit(5000, unit)} ${volumeLabel(unit)}.`);
      return;
    }
    setSaving(true);
    try {
      await updateWater(entry.id, ml);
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
      <h2 id={titleId} className="text-xl font-medium text-ink">Edit amount</h2>
      <form onSubmit={save} noValidate className="mt-4 space-y-4">
        <Input label={`Amount (${volumeLabel(unit)})`} type="number" step="any" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} error={error} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving}>Save</Button>
        </div>
      </form>
    </dialog>
  );
}
