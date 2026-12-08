import { BRAND_NAME, MARK } from '../../constants/brand.js';

// Logo mark (temporary placeholder picture, see constants/brand.js) followed by the name.
// If the picture file is missing, the name alone still shows.
export function Logo({ className = '', size = 'md', showName = true, tone = 'dark' }) {
  const box = size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src={MARK} alt="" width="32" height="32" className={`${box} shrink-0 rounded-[10px]`} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      {showName && <span className={`font-display font-medium tracking-tight ${tone === 'light' ? 'text-cream' : 'text-brand-900'} ${size === 'lg' ? 'text-2xl' : 'text-xl'}`}>{BRAND_NAME}</span>}
    </span>
  );
}
