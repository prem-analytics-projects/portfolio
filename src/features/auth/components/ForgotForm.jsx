import { useState } from 'react';
import Button from '../../../components/common/Button/Button';
import TextField from '../../../components/common/TextField/TextField';
import { forgotPassword } from '../../../services/api/authApi';
import { parseError } from '../../../services/api/client';

export default function ForgotForm({ onBack }) {
  const [email, setEmail] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(''); setInfo(''); setBusy(true);
    try {
      await forgotPassword(email.trim());
      setInfo('If an account exists for that email, a reset link is on its way.');
    } catch (ex) {
      const p = parseError(ex);
      setError(
        p.status === 404 || p.status === 405
          ? 'Password reset is not available yet. Please contact the site owner.'
          : p.message
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <p className="auth-sub">Enter your email and we will send you a reset link.</p>
      <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      <p className="auth-msg auth-msg--err" role="alert">{error}</p>
      {info && <p className="auth-msg auth-msg--ok" role="status">{info}</p>}
      <div className="auth-actions">
        <Button type="submit" fullWidth loading={busy}>Send reset link</Button>
      </div>
      <button type="button" className="auth-link auth-link--center" onClick={onBack}>Back to sign in</button>
    </form>
  );
}
