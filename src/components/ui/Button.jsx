import { Check, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

// Every button gives a small press response (scales down a few percent) and keeps a 44 px touch height on phones.
const base =
  'inline-flex select-none items-center justify-center gap-2 rounded-lg font-semibold transition-[background-color,transform,box-shadow] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 aria-busy:cursor-progress aria-busy:opacity-100 aria-busy:active:scale-100';

const variants = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 hover:shadow-lift',
  secondary: 'border border-line bg-card text-ink hover:bg-brand-50',
  danger: 'bg-danger text-white hover:bg-danger-dark',
  ghost: 'text-brand-700 hover:bg-brand-50',
};

const sizes = {
  sm: 'min-h-[36px] px-4 text-sm',
  md: 'min-h-[44px] px-5 text-sm',
  lg: 'min-h-[48px] px-6 text-base',
};

// Exported so plain <a> and <Link> elements can look like buttons too.
export const buttonStyles = ({ variant = 'primary', size = 'md', className = '' } = {}) =>
  [base, variants[variant], sizes[size], className].join(' ');

// `loading` shows a spinner and keeps the button at full strength (busy is not the same as disabled); `done` swaps the
// spinner for a check for a moment after the work finished.
export function Button({ variant, size, loading = false, done = false, disabled, className, type = 'button', children, ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonStyles({ variant, size, className })}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {done && !loading && <Check className="h-4 w-4 animate-pop" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function ButtonLink({ to, variant, size, className, children, ...props }) {
  return (
    <Link to={to} className={buttonStyles({ variant, size, className })} {...props}>
      {children}
    </Link>
  );
}
