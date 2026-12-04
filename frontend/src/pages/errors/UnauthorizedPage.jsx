import { ButtonLink } from '../../components/ui/Button.jsx';
import StatusPage from '../../components/common/StatusPage.jsx';

export default function UnauthorizedPage() {
  return (
    <StatusPage code="401" title="Sign in to continue" message="You need to be signed in to see this page.">
      <ButtonLink to="/login">Sign in</ButtonLink>
      <ButtonLink to="/" variant="secondary">Go to home</ButtonLink>
    </StatusPage>
  );
}
