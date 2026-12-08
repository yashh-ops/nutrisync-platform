import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { usePublicSettings } from '../hooks/usePublicSettings.js';
import { Logo } from '../components/common/Logo.jsx';
import PublicBottomNav from '../components/layout/PublicBottomNav.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';

// Shell for pages anyone can open without an account.
export default function PublicLayout() {
  const location = useLocation();
  const { settings } = usePublicSettings();
  const browsingClosed = settings?.publicContentBrowsing === false;
  const canRegister = settings?.registrationOpen !== false;
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" aria-label="NutriSync home"><Logo /></Link>
          <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
            <NavLink to="/foods" className={({ isActive }) => `hidden rounded-md px-3 py-1.5 text-sm font-medium md:inline-block ${isActive ? 'bg-brand-100 text-brand-800' : 'text-muted hover:bg-brand-50'}`}>
              Foods
            </NavLink>
            <NavLink to="/recipes" className={({ isActive }) => `hidden rounded-md px-3 py-1.5 text-sm font-medium md:inline-block ${isActive ? 'bg-brand-100 text-brand-800' : 'text-muted hover:bg-brand-50'}`}>
              Recipes
            </NavLink>
            <NavLink to="/workouts" className={({ isActive }) => `hidden rounded-md px-3 py-1.5 text-sm font-medium md:inline-block ${isActive ? 'bg-brand-100 text-brand-800' : 'text-muted hover:bg-brand-50'}`}>
              Workouts
            </NavLink>
            <ButtonLink to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">Sign in</ButtonLink>
            {canRegister && <ButtonLink to="/register" size="sm">Create account</ButtonLink>}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 pb-24 md:py-8 md:pb-8">
        {browsingClosed ? (
          <div className="mx-auto max-w-md py-16 text-center">
            <h1 className="text-xl font-medium text-ink">Sign in to browse</h1>
            <p className="mt-2 text-sm text-muted">Foods, recipes and workouts are available to signed-in members only right now.</p>
            <div className="mt-6"><ButtonLink to="/login">Sign in</ButtonLink></div>
          </div>
        ) : <div key={location.pathname} className="animate-rise"><Outlet /></div>}
      </main>
      <PublicBottomNav />
    </div>
  );
}
