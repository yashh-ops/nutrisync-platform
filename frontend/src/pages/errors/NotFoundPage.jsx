import { ButtonLink } from '../../components/ui/Button.jsx';
import StatusPage from '../../components/common/StatusPage.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function NotFoundPage() {
  const { user } = useAuth();
  return (
    <StatusPage code="404" title="Page not found" message="The page you're looking for doesn't exist or has been moved.">
      <ButtonLink to={user ? '/dashboard' : '/'}>{user ? 'Go to dashboard' : 'Go to home'}</ButtonLink>
    </StatusPage>
  );
}
