import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import ForbiddenPage from '../pages/errors/ForbiddenPage.jsx';

// Not signed in -> sign-in page. Missing permission -> 403 page. (UX only; the API enforces access.)
export default function ProtectedRoute({ permission }) {
  const { admin, can } = useAuth();
  const location = useLocation();
  if (!admin) return <Navigate to="/login" replace state={{ from: location }} />;
  const needed = [].concat(permission ?? []);
  if (!needed.every(can)) return <ForbiddenPage fullScreen={false} />;
  return <Outlet />;
}
