import { useState } from 'react';
import AuthCard from '../components/AuthCard';
import SegmentedTabs from '../../../components/common/SegmentedTabs/SegmentedTabs';
import LoginForm from '../components/LoginForm';
import SignupForm from '../components/SignupForm';
import ForgotForm from '../components/ForgotForm';

const TITLES = { login: 'Welcome back', signup: 'Create your account', forgot: 'Reset your password' };

export default function AuthPage() {
  const [mode, setMode] = useState('login');

  return (
    <AuthCard>
      {mode !== 'forgot' && (
        <SegmentedTabs
          label="Sign in or sign up"
          value={mode}
          onChange={setMode}
          options={[{ value: 'login', label: 'Sign in' }, { value: 'signup', label: 'Sign up' }]}
        />
      )}
      <h1>{TITLES[mode]}</h1>
      {mode === 'login' && <LoginForm onForgot={() => setMode('forgot')} />}
      {mode === 'signup' && <SignupForm />}
      {mode === 'forgot' && <ForgotForm onBack={() => setMode('login')} />}
    </AuthCard>
  );
}
