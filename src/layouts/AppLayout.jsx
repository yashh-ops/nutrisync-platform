import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import RouteProgress from '../components/layout/RouteProgress.jsx';
import { Avatar } from '../components/common/Avatar.jsx';
import { Logo } from '../components/common/Logo.jsx';
import BottomNav from '../components/layout/BottomNav.jsx';
import QuickActions from '../components/layout/QuickActions.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { openQuickAdd } from '../hooks/useQuickAdd.js';

// Searches the food list: that is the one search that exists. (Recipes have their own search on their page.)
function TopSearch() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  function submit(event) {
    event.preventDefault();
    const q = text.trim();
    navigate(q ? `/foods?q=${encodeURIComponent(q)}` : '/foods');
    setText('');
  }
  return (
    <form onSubmit={submit} role="search" className="relative w-full max-w-md">
      <label htmlFor="top-search" className="sr-only">Search foods</label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input id="top-search" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search foods, for example paneer or banana"
        className="w-full rounded-full border border-line bg-card py-2.5 pl-10 pr-4 text-sm text-ink transition-colors placeholder:text-muted/70 focus:border-brand-600" />
    </form>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const location = useLocation();

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout(); // clears the user; ProtectedRoute then redirects to /login
    } catch (error) {
      toast.error(error.message);
      setSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <RouteProgress />
      <Sidebar user={user} onSignOut={handleSignOut} signingOut={signingOut} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 hidden items-center justify-between gap-4 bg-cream/95 px-8 py-4 backdrop-blur md:flex xl:px-12">
          <TopSearch />
          <div className="flex items-center gap-3">
            <Button size="sm" onClick={() => openQuickAdd()} aria-haspopup="dialog"><Plus className="h-4 w-4" aria-hidden="true" />Quick add</Button>
            <Link to="/profile" aria-label="Your profile"><Avatar name={user.name} className="h-9 w-9 text-sm" /></Link>
          </div>
        </header>
        <header className="flex items-center justify-between bg-cream px-4 py-2.5 md:hidden">
          <Logo />
          <div className="flex items-center gap-1">
            <Link to="/foods?focus=1" aria-label="Search foods" className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-brand-50"><Search className="h-5 w-5" aria-hidden="true" /></Link>
            <Link to="/profile" aria-label="Your profile"><Avatar name={user.name} className="h-8 w-8 text-xs" /></Link>
          </div>
        </header>
        <main className="flex-1 px-4 pb-32 pt-2 md:px-8 md:pb-12 md:pt-2 xl:px-12">
          <div key={location.pathname} className="animate-rise"><Outlet /></div>
        </main>
      </div>
      <BottomNav />
      <QuickActions onSignOut={handleSignOut} />
    </div>
  );
}
