import StatusPage from '../../components/common/StatusPage.jsx';
import { ButtonLink } from '../../components/ui/Button.jsx';

export default function ForbiddenPage({ fullScreen = true }) {
  return (
    <StatusPage code="403" title="Access denied" message="Your account doesn't have permission to view this page. Ask a Super Admin if you need access." fullScreen={fullScreen}>
      <ButtonLink to="/dashboard">Go to dashboard</ButtonLink>
    </StatusPage>
  );
}
