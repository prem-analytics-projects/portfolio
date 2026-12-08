import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/common/Button/Button';
import TextField from '../../../components/common/TextField/TextField';
import PasswordField from '../../../components/common/PasswordField/PasswordField';
import { registerUser } from '../../../services/api/authApi';
import { parseError } from '../../../services/api/client';

export default function SignupForm() {
  const nav = useNavigate();
  const [f, setF] = useState({ firstName: '', lastName: '', email: '', mobile: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  function validate() {
    const e = {};
    if (!f.firstName.trim()) e.firstName = 'First name is required.';
    if (!f.lastName.trim()) e.lastName = 'Last name is required.';
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email address.';
    if (!/^\+?[1-9]\d{6,14}$/.test(f.mobile.trim())) e.mobile = 'Use your number with country code, e.g. +919876543210.';
    if (f.password.length < 8) e.password = 'Use at least 8 characters.';
    if (f.password !== f.confirm) e.confirm = 'The two passwords do not match.';
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    setError('');
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    try {
      const email = f.email.trim();
      await registerUser({
        firstName: f.firstName.trim(), lastName: f.lastName.trim(),
        email, mobile: f.mobile.trim(), password: f.password,
      });
      nav('/verify-email-sent', { state: { email } });
    } catch (ex) {
      const p = parseError(ex);
      setErrors(p.fields);
      setError(Object.keys(p.fields).length ? '' : p.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="auth-row2">
        <TextField label="First name" value={f.firstName} onChange={set('firstName')} error={errors.firstName} autoComplete="given-name" />
        <TextField label="Last name" value={f.lastName} onChange={set('lastName')} error={errors.lastName} autoComplete="family-name" />
      </div>
      <TextField label="Email" type="email" value={f.email} onChange={set('email')} error={errors.email} autoComplete="email" />
      <TextField label="Mobile (with country code)" type="tel" placeholder="+919876543210"
                 value={f.mobile} onChange={set('mobile')} error={errors.mobile} autoComplete="tel" />
      <PasswordField value={f.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
      <PasswordField label="Confirm password" value={f.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />

      <p className="auth-msg">After you verify your email, the super admin approves your account.</p>
      <p className="auth-msg auth-msg--err" role="alert">{error}</p>
      <div className="auth-actions">
        <Button type="submit" fullWidth loading={busy}>Create account</Button>
      </div>
    </form>
  );
}
