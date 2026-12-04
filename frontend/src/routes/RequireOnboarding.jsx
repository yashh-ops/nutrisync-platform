import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

// New accounts finish (or skip) onboarding before seeing the app.
export default function RequireOnboarding() {
  const { user } = useAuth();
  if (!user.onboardingCompleted) return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}
