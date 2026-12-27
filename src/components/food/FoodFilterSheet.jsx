import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { CUISINE_FILTERS, SORT_OPTIONS } from '../../constants/foodOptions.js';
import { Button } from '../ui/Button.jsx';

const chip = (active) => `min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors ${active ? 'border-brand-800 bg-brand-800 text-cream' : 'border-line bg-card text-ink hover:bg-brand-50'}`;

// The secondary filters (cuisine, category, sort) live here so the list is not buried under rows of chips. A bottom
// sheet on phones, a centred panel on larger screens. Choices apply at once; Show results just closes it.
export default function FoodFilterSheet({ open, onClose, cuisine, category, sort, categories, count, onChange, onClear }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}
      className="sheet m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-b-none rounded-t-3xl border border-line bg-cream p-0 shadow-lift backdrop:bg-ink/40 md:m-auto md:w-[calc(100%-2rem)] md:max-w-lg md:rounded-3xl">
      <div className="px-5 pb-safe pt-4">
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="font-display text-2xl font-normal text-ink">Filters</h2>
          <button type="button" onClick={onClose} aria-label="Close filters" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-brand-50"><X className="h-5 w-5" aria-hidden="true" /></button>
        </div>

        <fieldset className="mt-4">
          <legend className="text-sm font-medium text-ink">Cuisine</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {CUISINE_FILTERS.map(({ value, label }) => <button key={value || 'all'} type="button" aria-pressed={cuisine === value} onClick={() => onChange('cuisine', value)} className={chip(cuisine === value)}>{label}</button>)}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium text-ink">Category</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[{ id: '', slug: '', name: 'All foods' }, ...(categories ?? [])].map((c) => <button key={c.id || 'all'} type="button" aria-pressed={category === c.slug} onClick={() => onChange('category', c.slug)} className={chip(category === c.slug)}>{c.name}</button>)}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium text-ink">Sort by</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SORT_OPTIONS.map(({ value, label }) => <button key={value} type="button" aria-pressed={sort === value} onClick={() => onChange('sort', value === 'name' ? '' : value)} className={chip(sort === value)}>{label}</button>)}
          </div>
        </fieldset>

        <div className="sticky bottom-0 -mx-5 mt-6 flex gap-3 border-t border-line bg-cream px-5 py-3">
          <Button variant="secondary" className="flex-1" onClick={onClear}>Clear all</Button>
          <Button className="flex-[2]" onClick={onClose}>{typeof count === 'number' ? `Show ${count} ${count === 1 ? 'food' : 'foods'}` : 'Show results'}</Button>
        </div>
      </div>
    </dialog>
  );
}
