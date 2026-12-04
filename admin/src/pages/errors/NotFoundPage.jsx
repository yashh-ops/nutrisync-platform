import StatusPage from '../../components/common/StatusPage.jsx';
import { ButtonLink } from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function NotFoundPage() {
  const { admin } = useAuth();
  return (
    <StatusPage code="404" title="Page not found" message="The page you're looking for doesn't exist or has been moved.">
      <ButtonLink to={admin ? '/dashboard' : '/login'}>{admin ? 'Go to dashboard' : 'Go to sign in'}</ButtonLink>
    </StatusPage>
  );
}
