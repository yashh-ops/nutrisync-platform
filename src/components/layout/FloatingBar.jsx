import { useHideOnScroll } from '../../hooks/useHideOnScroll.js';

// The phone bar: a slim deep-green bar close to the bottom edge. Every slot is an icon with its name under it. It slides
// away while the page scrolls and returns when scrolling stops. Hidden from 768 px up (the sidebar is used there).
export function FloatingBar({ label = 'Main', children }) {
  const hidden = useHideOnScroll();
  return (
    <nav
      aria-label={label}
      className={`pointer-events-none fixed inset-x-0 bottom-safe z-20 flex justify-center px-4 transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none md:hidden ${hidden ? 'translate-y-20 opacity-0' : 'translate-y-0 opacity-100'}`}
    >
      <ul className="pointer-events-auto flex w-full max-w-sm items-center justify-between rounded-2xl bg-brand-900 px-1.5 py-1 shadow-soft">{children}</ul>
    </nav>
  );
}

// One slot. The current page gets a lighter tile and full-strength colour; the others are muted.
export const barLink = ({ isActive }) =>
  `flex h-12 min-w-[52px] flex-col items-center justify-center gap-[3px] rounded-xl px-2 text-[10px] font-medium leading-none transition-colors ${isActive ? 'bg-white/12 text-white' : 'text-brand-200 hover:text-white'}`;
