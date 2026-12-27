import { Plus } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/navigation.js';
import { openQuickAdd, useQuickAdd } from '../../hooks/useQuickAdd.js';
import { FloatingBar, barLink } from './FloatingBar.jsx';

// The phone bar: Home, Diary, [+], Workouts, Progress, each with its name. The raised "+" in the middle opens the
// "Add to today" menu (food, workout, water, weight and the rest of the app, with sign out). Profile is the avatar in the header.
export default function BottomNav() {
  const { open } = useQuickAdd();
  const location = useLocation();
  const primary = NAV_ITEMS.filter((item) => item.primary);
  const left = primary.slice(0, 2);
  const right = primary.slice(2);
  const adding = open || ['/add-food', '/start-workout'].includes(location.pathname);
  const renderSlot = ({ to, label, icon: Icon }) => (
    <li key={to} className="flex-1">
      <NavLink to={to} className={(state) => `${barLink(state)} w-full`}>
        <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
        <span>{label}</span>
      </NavLink>
    </li>
  );

  return (
    <FloatingBar>
      {left.map(renderSlot)}
      <li className="-mt-8 px-1">
        <button
          type="button"
          onClick={() => openQuickAdd()}
          aria-haspopup="dialog"
          aria-label="Add to today"
          className={`flex h-14 w-14 items-center justify-center rounded-full text-brand-900 shadow-float ring-[5px] ring-cream transition-[transform,background-color] active:scale-90 ${adding ? 'bg-brand-200' : 'bg-cream hover:bg-white'}`}
        >
          <Plus className={`h-7 w-7 transition-transform duration-300 ${open ? 'rotate-45' : ''}`} aria-hidden="true" />
        </button>
      </li>
      {right.map(renderSlot)}
    </FloatingBar>
  );
}
