import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button/Button';
import TextField from '../../../components/common/TextField/TextField';
import PasswordField from '../../../components/common/PasswordField/PasswordField';
import { loginUser } from '../../../services/api/authApi';
import { parseError } from '../../../services/api/client';
import { saveSession, landingPath } from '../../../services/storage/session';

export default function LoginForm({ onForgot }) {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await loginUser({ email: email.trim(), password });
      saveSession(data);
      nav(landingPath(data.user), { replace: true, state: { email: email.trim() } });
    } catch (ex) {
      const p = parseError(ex);
      setError(
        p.status === 401 || p.status === 403
          ? 'Email or password is incorrect, or your email is not verified yet.'
          : p.message
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                 required autoComplete="email" />
      <PasswordField value={password} onChange={(e) => setPassword(e.target.value)}
                     required autoComplete="current-password" />
      <button type="button" className="auth-link auth-link--right" onClick={onForgot}>Forgot password?</button>

      <p className="auth-msg auth-msg--err" role="alert">{error}</p>
      {error && (
        <button type="button" className="auth-link"
                onClick={() => nav('/verify-email-sent', { state: { email: email.trim() } })}>
          Email not verified? Resend verification email
        </button>
      )}
      <div className="auth-actions">
        <Button type="submit" fullWidth loading={busy}>Sign in</Button>
      </div>
    </form>
  );
}
