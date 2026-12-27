import { Apple, Dumbbell, LogOut } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/navigation.js';
import { Avatar } from '../common/Avatar.jsx';
import { Logo } from '../common/Logo.jsx';
import { Button } from '../ui/Button.jsx';
import { mealForNow } from './QuickActions.jsx';

export default function Sidebar({ user, onSignOut, signingOut }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-card px-4 py-6 md:flex">
      <Link to="/dashboard" aria-label="NutriSync home" className="px-2"><Logo /></Link>
      <div className="mt-6 grid grid-cols-2 gap-2">
        <Link to={`/add-food?meal=${mealForNow()}`} className="flex min-h-[64px] flex-col items-start justify-between rounded-xl bg-brand-800 p-3 text-cream transition-colors hover:bg-brand-900">
          <Apple className="h-5 w-5" aria-hidden="true" /><span className="text-sm font-semibold">Add food</span>
        </Link>
        <Link to="/start-workout" className="flex min-h-[64px] flex-col items-start justify-between rounded-xl bg-brand-100 p-3 text-brand-900 transition-colors hover:bg-brand-200">
          <Dumbbell className="h-5 w-5" aria-hidden="true" /><span className="text-sm font-semibold">Workout</span>
        </Link>
      </div>
      <nav aria-label="Main" className="mt-6 flex-1 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                isActive ? 'bg-brand-800 font-medium text-cream' : 'font-medium text-muted hover:bg-brand-50 hover:text-ink'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-line pt-4">
        <Link to="/profile" className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-brand-50">
          <Avatar name={user.name} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{user.name}</span>
            <span className="block truncate text-xs text-muted">{user.email}</span>
          </span>
        </Link>
        <Button variant="ghost" size="sm" className="mt-2 w-full justify-start" onClick={onSignOut} loading={signingOut}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
