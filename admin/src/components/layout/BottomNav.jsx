import { MoreHorizontal } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const linkClass = ({ isActive }) =>
  `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-xs ${isActive ? 'text-white' : 'text-brand-200'}`;

// Mobile navigation (the template's dark green bar). With more than five destinations it shows the primary items
// plus a "More" button that opens the rest in a sheet, so labels never get squeezed.
export default function BottomNav({ items }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const dialogRef = useRef(null);
  const titleId = useId();
  const location = useLocation();

  useEffect(() => setMoreOpen(false), [location.pathname]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (moreOpen && !dialog.open) dialog.showModal();
    if (!moreOpen && dialog.open) dialog.close();
  }, [moreOpen]);

  if (items.length < 2) return null;
  const needsMore = items.length > 5;
  const visible = needsMore ? items.filter((item) => item.primary) : items;
  const rest = needsMore ? items.filter((item) => !item.primary) : [];
  const restActive = rest.some((item) => location.pathname.startsWith(item.to));

  return (
    <>
      <nav aria-label="Main" className="fixed inset-x-3 bottom-3 z-20 rounded-2xl bg-brand-800 px-2 py-2 shadow-soft md:hidden">
        <ul className="flex justify-around">
          {visible.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} className={linkClass}><Icon className="h-5 w-5" aria-hidden="true" />{label}</NavLink>
            </li>
          ))}
          {needsMore && (
            <li>
              <button type="button" onClick={() => setMoreOpen(true)} aria-haspopup="dialog" className={linkClass({ isActive: restActive })}>
                <MoreHorizontal className="h-5 w-5" aria-hidden="true" />More
              </button>
            </li>
          )}
        </ul>
      </nav>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onCancel={(event) => { event.preventDefault(); setMoreOpen(false); }}
        onClick={(event) => event.target === dialogRef.current && setMoreOpen(false)}
        className="m-0 mt-auto w-full max-w-none rounded-t-2xl border border-line bg-card p-5 shadow-soft backdrop:bg-ink/40 md:hidden"
      >
        <h2 id={titleId} className="text-base font-semibold text-ink">More</h2>
        <ul className="mt-3 space-y-1">
          {rest.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${isActive ? 'bg-brand-100 text-brand-800' : 'text-ink hover:bg-brand-50'}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />{label}
              </NavLink>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setMoreOpen(false)} className="mt-3 w-full rounded-xl border border-line py-2.5 text-sm font-medium text-ink">Close</button>
      </dialog>
    </>
  );
}
