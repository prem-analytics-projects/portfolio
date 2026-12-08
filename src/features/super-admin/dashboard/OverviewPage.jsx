import { Link } from 'react-router-dom';
import { FiCheckCircle, FiRefreshCw } from 'react-icons/fi';
import Button from '../../../components/common/Button/Button';
import StatCard from '../../../components/common/StatCard/StatCard';
import EmptyState from '../../../components/common/EmptyState/EmptyState';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import ErrorState from '../../../components/feedback/ErrorState';
import { getSession } from '../../../services/storage/session';
import { approvedRole, fullName, initials, pendingSince, registrationState, ROLE_LABEL } from '../../../utils/userHelpers';
import { timeAgo } from '../../../utils/format';
import { useSuperAdmin } from '../SuperAdminContext';
import '../superAdmin.css';
import './OverviewPage.css';

export default function OverviewPage() {
  const { users, loading, error, load, pendingCount } = useSuperAdmin();
  const me = getSession()?.user;

  if (error) return <ErrorState message={error} onRetry={() => load()} />;

  const staff = users.filter((u) => ['ADMIN', 'EDITOR'].includes(approvedRole(u))).length;
  const blocked = users.filter((u) => u.accountStatus !== 'ACTIVE').length;
  const pending = users.filter((u) => registrationState(u) === 'pending');

  const rows = ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'USER'].map((r) => ({
    label: ROLE_LABEL[r],
    count: users.filter((u) => approvedRole(u) === r).length,
  }));
  rows.push({ label: 'No access', count: users.filter((u) => !approvedRole(u)).length });
  const max = Math.max(1, ...rows.map((r) => r.count));

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Welcome back{me?.firstName ? `, ${me.firstName}` : ''}</h1>
          <p className="page__sub">
            {loading
              ? 'Loading your workspace…'
              : pendingCount > 0
                ? `${pendingCount} ${pendingCount === 1 ? 'person is' : 'people are'} waiting for your approval.`
                : 'Nobody is waiting for approval right now.'}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => load()} disabled={loading}>
          <FiRefreshCw aria-hidden="true" style={{ marginRight: 8 }} /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="ov-stats">{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={104} radius={14} />)}</div>
      ) : (
        <div className="ov-stats">
          <StatCard label="Waiting for approval" value={pendingCount} hint="Review requests" to="/super-admin/approvals" tone={pendingCount ? 'warn' : undefined} />
          <StatCard label="Total users" value={users.length} hint="All registered accounts" to="/super-admin/users" />
          <StatCard label="Admins and editors" value={staff} hint="Can manage content" />
          <StatCard label="Disabled or locked" value={blocked} hint="Cannot sign in" />
        </div>
      )}

      <div className="ov-grid">
        <section className="panel panel--pad" aria-labelledby="by-role">
          <h2 id="by-role">Users by role</h2>
          {loading ? (
            <div className="skels"><Skeleton height={18} /><Skeleton height={18} /><Skeleton height={18} /></div>
          ) : (
            <ul className="bars">
              {rows.map((r) => (
                <li key={r.label}>
                  <span className="bars__label">{r.label}</span>
                  <span className="bars__track" aria-hidden="true">
                    <span className="bars__fill" style={{ width: `${(r.count / max) * 100}%` }} />
                  </span>
                  <span className="bars__count">{r.count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel" aria-labelledby="waiting">
          <div className="ov-head">
            <h2 id="waiting">Waiting for approval</h2>
            {pending.length > 0 && <Link to="/super-admin/approvals" className="auth-link">Review all</Link>}
          </div>
          {loading ? (
            <div className="skels"><Skeleton height={44} /><Skeleton height={44} /></div>
          ) : pending.length === 0 ? (
            <EmptyState icon={<FiCheckCircle />} title="All caught up" text="New sign-ups that need a decision will show up here." />
          ) : (
            <ul className="list">
              {pending.slice(0, 5).map((u) => (
                <li key={u.userId} className="item">
                  <div className="row ov-row">
                    <div className="person">
                      <span className="avatar" aria-hidden="true">{initials(u)}</span>
                      <div>
                        <div className="person__name">{fullName(u)}</div>
                        <div className="person__mail">{u.email}</div>
                      </div>
                    </div>
                    <span className="muted small">{timeAgo(pendingSince(u))}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
