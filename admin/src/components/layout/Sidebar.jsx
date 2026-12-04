import { LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { roleLabel } from '../../constants/roles.js';
import { Avatar } from '../common/Avatar.jsx';
import { Logo } from '../common/Logo.jsx';
import { Button } from '../ui/Button.jsx';

export default function Sidebar({ items, admin, onSignOut, signingOut }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-card px-4 py-6 md:flex">
      <div className="px-2">
        <Logo />
      </div>
      <nav aria-label="Main" className="mt-8 flex-1 space-y-1 overflow-y-auto">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                isActive ? 'bg-brand-100 font-semibold text-brand-900' : 'font-medium text-muted hover:bg-brand-50 hover:text-ink'
              }`
            }
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-line pt-4">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <Avatar name={admin.name} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{admin.name}</span>
            <span className="block truncate text-xs text-muted">{roleLabel(admin.role)}</span>
          </span>
        </div>
        <Button variant="ghost" size="sm" className="mt-3 w-full justify-start" onClick={onSignOut} loading={signingOut}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
