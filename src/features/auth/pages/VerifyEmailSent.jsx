import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import Button from '../../../components/common/Button/Button';
import ButtonLink from '../../../components/common/Button/ButtonLink';
import { resendVerification } from '../../../services/api/authApi';
import { parseError } from '../../../services/api/client';

export default function VerifyEmailSent() {
  const email = useLocation().state?.email || '';
  const [wait, setWait] = useState(0);
  const [msg, setMsg] = useState({ text: '', err: false });

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function resend() {
    setMsg({ text: '', err: false });
    try {
      await resendVerification(email);
      setMsg({ text: 'Verification email sent again.', err: false });
      setWait(30);
    } catch (ex) {
      setMsg({ text: parseError(ex).message, err: true });
    }
  }

  return (
    <AuthCard center>
      <div className="auth-icon" aria-hidden="true">✉</div>
      <h1>Check your email</h1>
      <p className="auth-sub">
        We sent a verification link to <strong>{email || 'your email address'}</strong>.
        Open it to confirm your account.
      </p>
      <div className="auth-actions">
        <ButtonLink href="mailto:" fullWidth>Open email app</ButtonLink>
        {email && (
          <Button variant="ghost" fullWidth onClick={resend} disabled={wait > 0}>
            {wait > 0 ? `Resend in ${wait}s` : 'Resend email'}
          </Button>
        )}
      </div>
      <p className={`auth-msg ${msg.err ? 'auth-msg--err' : 'auth-msg--ok'}`} role="status">{msg.text}</p>
      <Link className="auth-link auth-link--center" to="/auth">Back to sign in</Link>
    </AuthCard>
  );
}
