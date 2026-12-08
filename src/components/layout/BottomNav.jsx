import { Plus } from 'lucide-react';
import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/navigation.js';
import { FloatingBar, barLink } from './FloatingBar.jsx';
import QuickActions from './QuickActions.jsx';

// Slim floating bar (see FloatingBar): Home, Diary, [+], Workouts, Progress. Icons only, except the current page,
// which shows its name. The "+" opens Quick actions, where everything else lives (meal plans, foods, recipes,
// water, profile) together with sign out. Profile is also the avatar in the header.
export default function BottomNav({ onSignOut }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const primary = NAV_ITEMS.filter((item) => item.primary);
  const left = primary.slice(0, 2);
  const right = primary.slice(2);
  const elsewhere = NAV_ITEMS.filter((item) => !item.primary).some((item) => location.pathname.startsWith(item.to));
  const renderSlot = ({ to, label, icon: Icon }) => (
    <li key={to}>
      <NavLink to={to} aria-label={label} className={barLink}>
        {({ isActive }) => (<><Icon className="h-[18px] w-[18px]" aria-hidden="true" />{isActive && <span className="animate-fade">{label}</span>}</>)}
      </NavLink>
    </li>
  );

  return (
    <>
      <FloatingBar>
        {left.map(renderSlot)}
        <li>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-label="Quick actions"
            className={`mx-1 flex h-11 w-11 items-center justify-center rounded-full text-white transition-[transform,background-color] active:scale-90 ${elsewhere ? 'bg-brand-400' : 'bg-brand-600 hover:bg-brand-400'}`}
          >
            <Plus className={`h-5 w-5 transition-transform duration-300 ${open ? 'rotate-45' : ''}`} aria-hidden="true" />
          </button>
        </li>
        {right.map(renderSlot)}
      </FloatingBar>
      <QuickActions open={open} onClose={() => setOpen(false)} onSignOut={onSignOut} />
    </>
  );
}
