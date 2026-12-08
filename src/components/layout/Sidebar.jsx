import { LogOut } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants/navigation.js';
import { Avatar } from '../common/Avatar.jsx';
import { Logo } from '../common/Logo.jsx';
import { Button } from '../ui/Button.jsx';

export default function Sidebar({ user, onSignOut, signingOut }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-card px-4 py-6 md:flex">
      <Link to="/dashboard" aria-label="NutriSync home" className="px-2"><Logo /></Link>
      <nav aria-label="Main" className="mt-8 flex-1 space-y-0.5 overflow-y-auto">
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
