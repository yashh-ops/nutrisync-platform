// The bar is capped at 100% wide; the numbers shown next to it are not capped. It fills from the left when it first
// appears and glides when the value changes. Going above a target is shown in amber, never as an error.
export function ProgressBar({ value, max, label, over = false, tone = 'light', thin = false }) {
  const width = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-valuetext={`${value} of ${max}`}
      className={`${thin ? 'h-1.5' : 'h-2'} overflow-hidden rounded-full ${tone === 'dark' ? 'bg-white/20' : 'bg-brand-100'}`}
    >
      <div className={`${thin ? 'h-1.5' : 'h-2'} origin-left animate-grow-x rounded-full transition-[width] duration-700 ease-out ${over ? 'bg-accent' : tone === 'dark' ? 'bg-cream' : 'bg-brand-600'}`} style={{ width: `${width}%` }} />
    </div>
  );
}
