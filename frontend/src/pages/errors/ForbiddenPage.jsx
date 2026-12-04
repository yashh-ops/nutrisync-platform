import { ButtonLink } from '../../components/ui/Button.jsx';
import StatusPage from '../../components/common/StatusPage.jsx';

export default function ForbiddenPage() {
  return (
    <StatusPage code="403" title="Access denied" message="Your account doesn't have access to this page.">
      <ButtonLink to="/">Go to home</ButtonLink>
    </StatusPage>
  );
}
