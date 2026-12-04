import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Avatar } from '../components/common/Avatar.jsx';
import { Logo } from '../components/common/Logo.jsx';
import BottomNav from '../components/layout/BottomNav.jsx';
import QuickActions from '../components/layout/QuickActions.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.js';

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
  const [quickOpen, setQuickOpen] = useState(false);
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
      <Sidebar user={user} onSignOut={handleSignOut} signingOut={signingOut} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="hidden items-center justify-between gap-4 bg-cream px-10 py-4 md:flex">
          <TopSearch />
          <div className="flex items-center gap-3">
            <Button size="sm" onClick={() => setQuickOpen(true)} aria-haspopup="dialog"><Plus className="h-4 w-4" aria-hidden="true" />Quick add</Button>
            <Link to="/profile" aria-label="Your profile"><Avatar name={user.name} className="h-9 w-9 text-sm" /></Link>
          </div>
        </header>
        <header className="flex items-center justify-between bg-cream px-4 py-3 md:hidden">
          <Logo />
          <Link to="/profile" aria-label="Your profile"><Avatar name={user.name} /></Link>
        </header>
        <main className="flex-1 px-4 pb-28 pt-2 md:px-10 md:pb-10 md:pt-2">
          <div key={location.pathname} className="animate-rise"><Outlet /></div>
        </main>
      </div>
      <BottomNav onSignOut={handleSignOut} />
      <QuickActions open={quickOpen} onClose={() => setQuickOpen(false)} />
    </div>
  );
}
