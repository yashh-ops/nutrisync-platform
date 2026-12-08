import { useAuth } from '../../hooks/useAuth.js';
import BottomNav from './BottomNav.jsx';
import PublicBottomNav from './PublicBottomNav.jsx';

// For the landing page, which both signed-in and signed-out people open.
export default function SiteBottomNav() {
  const { user, logout } = useAuth();
  return user ? <BottomNav onSignOut={logout} signingOut={false} /> : <PublicBottomNav />;
}
