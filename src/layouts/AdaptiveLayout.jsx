import { useAuth } from '../hooks/useAuth.js';
import AppLayout from './AppLayout.jsx';
import PublicLayout from './PublicLayout.jsx';

// Public pages (like the food browser) use the app shell for signed-in users and a simple header for visitors.
export default function AdaptiveLayout() {
  const { user } = useAuth();
  return user ? <AppLayout /> : <PublicLayout />;
}
