import { forwardRef, useId } from 'react';

// forwardRef lets React Hook Form's register() attach to the real <input>.
export const Input = forwardRef(function Input({ label, error, hint, className = '', type = 'text', ...props }, ref) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && !error ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`w-full rounded-xl border bg-card px-4 py-3 text-sm text-ink transition-colors placeholder:text-muted focus:border-brand-600 md:py-2.5 ${
          error ? 'border-danger' : 'border-line'
        }`}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
});
