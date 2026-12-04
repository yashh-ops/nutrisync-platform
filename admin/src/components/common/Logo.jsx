import { BRAND_NAME, MARK } from '../../constants/brand.js';

// Logo mark (temporary placeholder picture, see constants/brand.js), the name and a small "Admin" tag.
export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src={MARK} alt="" width="32" height="32" className="h-8 w-8 shrink-0 rounded-[10px]" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      <span className="inline-flex items-baseline gap-2">
        <span className="font-display text-xl font-bold tracking-tight text-brand-900">{BRAND_NAME}</span>
        <span className="text-xs font-semibold text-muted">Admin</span>
      </span>
    </span>
  );
}
