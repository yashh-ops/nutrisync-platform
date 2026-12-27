import { useHideOnScroll } from '../../hooks/useHideOnScroll.js';

// The bar that floats above the page on phones: a deep-green rounded bar, every item an icon with its name under it.
// It slides down out of view while the page scrolls and slides back when scrolling stops. Hidden from 768 px up,
// where the sidebar or header is used instead.
export function FloatingBar({ label = 'Main', children }) {
  const hidden = useHideOnScroll();
  return (
    <nav
      aria-label={label}
      className={`pointer-events-none fixed inset-x-0 bottom-safe z-20 flex justify-center px-3 transition-all duration-300 ease-out motion-reduce:transition-none md:hidden ${hidden ? 'translate-y-28 opacity-0' : 'translate-y-0 opacity-100'}`}
    >
      <ul className="pointer-events-auto flex w-full max-w-md items-end justify-between gap-0.5 rounded-[1.75rem] bg-brand-900 px-2 pb-1.5 pt-1.5 shadow-float">{children}</ul>
    </nav>
  );
}

// One slot: icon over a small name. The current page is lifted onto a lighter tile.
export const barLink = ({ isActive }) =>
  `flex h-14 min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 text-[11px] font-medium leading-none transition-colors ${isActive ? 'bg-white/15 text-white' : 'text-brand-200 hover:text-white'}`;
