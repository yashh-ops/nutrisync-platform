import { Apple, ChefHat, Dumbbell, Home, LogIn } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { FloatingBar, barLink } from './FloatingBar.jsx';

const ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/foods', label: 'Foods', icon: Apple },
  { to: '/recipes', label: 'Recipes', icon: ChefHat },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/login', label: 'Sign in', icon: LogIn },
];

// The phone bar for signed-out visitors. Same look as the signed-in bar; only routes anyone may open.
export default function PublicBottomNav() {
  return (
    <FloatingBar>
      {ITEMS.map(({ to, label, icon: Icon, end }) => (
        <li key={to} className="flex-1">
          <NavLink to={to} end={end} className={(state) => `${barLink(state)} w-full`}>
            <Icon className="h-[22px] w-[22px]" aria-hidden="true" /><span>{label}</span>
          </NavLink>
        </li>
      ))}
    </FloatingBar>
  );
}
