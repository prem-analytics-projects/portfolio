import { Link } from 'react-router-dom';
import './StatCard.css';

export default function StatCard({ label, value, hint, to, tone }) {
  const body = (
    <>
      <span className="stat__label">{label}</span>
      <strong className="stat__value">{value}</strong>
      {hint && <span className="stat__hint">{hint}</span>}
    </>
  );
  const cls = `stat ${tone ? `stat--${tone}` : ''}`;
  return to ? <Link to={to} className={`${cls} stat--link`}>{body}</Link> : <div className={cls}>{body}</div>;
}
