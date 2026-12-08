import { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import AuthCard from '../components/AuthCard';
import { verifyEmail } from '../../../services/api/authApi';
import { parseError } from '../../../services/api/client';
import PendingApproval from './PendingApproval';

// Opened from the email link: /verify-email?token=...
export default function VerifyEmail() {
  const token = useSearchParams()[0].get('token');
  const [state, setState] = useState(token ? 'loading' : 'error');
  const [message, setMessage] = useState(token ? '' : 'This link is missing its token.');
  const ran = useRef(false); // StrictMode runs effects twice; the token is one-time use

  useEffect(() => {
    if (!token || ran.current) return;
    ran.current = true;
    verifyEmail(token)
      .then(() => setState('done'))
      .catch((ex) => { setMessage(parseError(ex).message); setState('error'); });
  }, [token]);

  if (state === 'done') return <PendingApproval verified />;

  return (
    <AuthCard center>
      {state === 'loading' ? (
        <>
          <div className="auth-icon" aria-hidden="true">…</div>
          <h1>Verifying your email</h1>
        </>
      ) : (
        <>
          <div className="auth-icon" aria-hidden="true">⚠</div>
          <h1>Link not valid</h1>
          <p className="auth-sub">{message || 'This link has expired or was already used.'}</p>
          <Link className="auth-link auth-link--center" to="/auth">Back to sign in</Link>
        </>
      )}
    </AuthCard>
  );
}
