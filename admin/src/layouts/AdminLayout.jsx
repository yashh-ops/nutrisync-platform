import { LogOut } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Outlet, useLocation } from 'react-router-dom';
import { Logo } from '../components/common/Logo.jsx';
import BottomNav from '../components/layout/BottomNav.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';
import { NAV_ITEMS } from '../constants/navigation.js';
import { useAuth } from '../hooks/useAuth.js';

export default function AdminLayout() {
  const location = useLocation();
  const { admin, can, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const items = NAV_ITEMS.filter((item) => !item.permission || can(item.permission));

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
    } catch (error) {
      toast.error(error.message);
      setSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar items={items} admin={admin} onSignOut={handleSignOut} signingOut={signingOut} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-card px-4 py-3 md:hidden">
          <Logo />
          <button type="button" onClick={handleSignOut} disabled={signingOut} aria-label="Sign out" className="rounded-full p-2 text-muted hover:bg-brand-50">
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>
        <main className="flex-1 px-4 py-6 pb-28 md:px-10 md:py-8 md:pb-8">
          <div key={location.pathname} className="animate-rise"><Outlet /></div>
        </main>
      </div>
      <BottomNav items={items} />
    </div>
  );
}
