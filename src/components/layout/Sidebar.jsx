import { LogOut } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { NAV_GROUPS } from '../../constants/navigation.js';
import { Avatar } from '../common/Avatar.jsx';
import { Logo } from '../common/Logo.jsx';

// One compact sidebar: destinations in quiet groups, the account at the bottom. Actions (add food, start a workout, add
// water) live in the top bar's Quick add, not here, so nothing is offered twice.
export default function Sidebar({ user, onSignOut, signingOut }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-card px-3 py-5 md:flex">
      <Link to="/dashboard" aria-label="NutriSync home" className="px-3"><Logo /></Link>
      <nav aria-label="Main" className="mt-6 flex-1 space-y-5 overflow-y-auto pr-1">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-xs font-medium text-muted">{group.label}</p>
            <ul className="mt-1.5 space-y-0.5">
              {group.items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      `relative flex min-h-[40px] items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
                        isActive ? 'bg-brand-100 font-semibold text-brand-900 before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-brand-700' : 'font-medium text-muted hover:bg-brand-50 hover:text-ink'
                      }`
                    }
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
        <Link to="/profile" className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-brand-50">
          <Avatar name={user.name} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{user.name}</span>
            <span className="block truncate text-xs text-muted">{user.email}</span>
          </span>
        </Link>
        <button type="button" onClick={onSignOut} disabled={signingOut} aria-label="Sign out" title="Sign out" aria-busy={signingOut || undefined}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-brand-50 hover:text-ink disabled:opacity-100 aria-busy:cursor-progress"><LogOut className="h-[18px] w-[18px]" aria-hidden="true" /></button>
      </div>
    </aside>
  );
}
