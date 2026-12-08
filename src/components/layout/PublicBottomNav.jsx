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
        <li key={to}>
          <NavLink to={to} end={end} aria-label={label} className={barLink}>
            {({ isActive }) => (<><Icon className="h-[18px] w-[18px]" aria-hidden="true" />{isActive && <span>{label}</span>}</>)}
          </NavLink>
        </li>
      ))}
    </FloatingBar>
  );
}
