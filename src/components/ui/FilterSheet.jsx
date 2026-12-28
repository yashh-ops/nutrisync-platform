import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { Button } from './Button.jsx';

// The shared filters sheet: a bottom sheet on phones, a centred panel on larger screens. Choices apply as they are made;
// the bottom button just closes it and says how many results there are.
export default function FilterSheet({ open, onClose, onClear, count, noun = 'results', children }) {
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
        {children}
        <div className="sticky bottom-0 -mx-5 mt-6 flex gap-3 border-t border-line bg-cream px-5 py-3">
          <Button variant="secondary" className="flex-1" onClick={onClear}>Clear all</Button>
          <Button className="flex-[2]" onClick={onClose}>{typeof count === 'number' ? `Show ${count} ${count === 1 ? noun.replace(/s$/, '') : noun}` : 'Show results'}</Button>
        </div>
      </div>
    </dialog>
  );
}

export const sheetChip = (active) => `min-h-[40px] rounded-full border px-4 text-sm font-medium transition-colors ${active ? 'border-brand-800 bg-brand-800 text-cream' : 'border-line bg-card text-ink hover:bg-brand-50'}`;
