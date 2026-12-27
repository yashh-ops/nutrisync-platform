import { Plus } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/navigation.js';
import { openQuickAdd, useQuickAdd } from '../../hooks/useQuickAdd.js';
import { FloatingBar, barLink } from './FloatingBar.jsx';

// The phone bar: Home, Diary, [+], Workouts, Progress, each with its name. The "+" in the middle opens the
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
        <Icon className="h-5 w-5" aria-hidden="true" />
        <span>{label}</span>
      </NavLink>
    </li>
  );

  return (
    <FloatingBar>
      {left.map(renderSlot)}
      <li className="px-1">
        <button
          type="button"
          onClick={() => openQuickAdd()}
          aria-haspopup="dialog"
          aria-label="Add to today"
          className={`flex h-11 w-11 items-center justify-center rounded-full text-brand-900 transition-[transform,background-color] active:scale-90 ${adding ? 'bg-brand-200' : 'bg-cream hover:bg-white'}`}
        >
          <Plus className={`h-6 w-6 transition-transform duration-200 ${open ? 'rotate-45' : ''}`} aria-hidden="true" />
        </button>
      </li>
      {right.map(renderSlot)}
    </FloatingBar>
  );
}
