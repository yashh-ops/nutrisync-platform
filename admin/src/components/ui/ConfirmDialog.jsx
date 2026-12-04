import { useEffect, useId, useRef } from 'react';
import { Button } from './Button.jsx';

// Uses the browser's native <dialog>: focus is trapped, Escape closes it, and screen readers announce it.
export function ConfirmDialog({ open, title, message, confirmLabel, variant = 'danger', loading = false, onConfirm, onCancel }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault(); // we close it ourselves through the `open` prop
        if (!loading) onCancel();
      }}
      className="sheet m-0 mt-auto w-full max-w-none rounded-b-none rounded-t-2xl border border-line bg-card p-6 pb-safe shadow-lift backdrop:bg-ink/40 md:m-auto md:w-[calc(100%-2rem)] md:max-w-sm md:rounded-2xl md:pb-6"
    >
      <h2 id={titleId} className="text-xl font-medium text-ink">{title}</h2>
      <p className="mt-2 text-sm text-muted">{message}</p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>Cancel</Button>
        <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
}
