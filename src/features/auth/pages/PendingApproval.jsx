import AuthCard from '../components/AuthCard';
import ButtonLink from '../../../components/common/Button/ButtonLink';
import { clearSession } from '../../../services/storage/session';

export default function PendingApproval({ verified = false }) {
  return (
    <AuthCard center>
      <div className="auth-icon" aria-hidden="true">⏳</div>
      <h1>Waiting for admin approval</h1>
      <p className="auth-sub">
        {verified ? 'Your email is verified. ' : ''}
        The super admin needs to approve your account before you can use the panel.
        Sign in again later to check.
      </p>
      <div className="auth-actions">
        <ButtonLink to="/auth" fullWidth onClick={clearSession}>Back to sign in</ButtonLink>
      </div>
    </AuthCard>
  );
}
