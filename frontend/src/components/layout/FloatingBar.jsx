import { useHideOnScroll } from '../../hooks/useHideOnScroll.js';

// The slim, rounded bar that floats above the page on phones. It slides down out of view while the page scrolls and
// slides back when scrolling stops. Hidden from 768 px up, where the sidebar or header is used instead.
export function FloatingBar({ label = 'Main', children }) {
  const hidden = useHideOnScroll();
  return (
    <nav
      aria-label={label}
      className={`pointer-events-none fixed inset-x-0 bottom-safe z-20 flex justify-center px-4 transition-all duration-300 ease-out motion-reduce:transition-none md:hidden ${hidden ? 'translate-y-24 opacity-0' : 'translate-y-0 opacity-100'}`}
    >
      <ul className="pointer-events-auto flex items-center gap-0.5 rounded-full bg-brand-900 p-1.5 shadow-float">{children}</ul>
    </nav>
  );
}

export const barLink = ({ isActive }) =>
  `flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${isActive ? 'bg-cream text-brand-900' : 'text-brand-200 hover:text-white'}`;
