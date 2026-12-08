import './AuthCard.css';

export default function AuthCard({ children, center = false }) {
  return (
    <main className="auth-bg">
      <div className="auth-grid" aria-hidden="true" />
      <section className={`auth-card ${center ? 'auth-card--center' : ''}`}>{children}</section>
    </main>
  );
}
