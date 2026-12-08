import { useMemo, useState } from 'react';
import { FiChevronDown, FiChevronUp, FiRefreshCw, FiSearch, FiUsers } from 'react-icons/fi';
import Badge from '../../../components/common/Badge/Badge';
import Button from '../../../components/common/Button/Button';
import EmptyState from '../../../components/common/EmptyState/EmptyState';
import Select from '../../../components/common/Select/Select';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import TextField from '../../../components/common/TextField/TextField';
import ConfirmDialog from '../../../components/feedback/ConfirmDialog';
import ErrorState from '../../../components/feedback/ErrorState';
import { getSession } from '../../../services/storage/session';
import {
  approvedRole, fullName, initials, registrationState, ROLE_LABEL, ROLES, STATUS_LABEL,
} from '../../../utils/userHelpers';
import { formatDate, formatDateTime } from '../../../utils/format';
import { useSuperAdmin } from '../SuperAdminContext';
import '../superAdmin.css';

const COLS = 'minmax(0,2.4fr) minmax(0,1.3fr) minmax(0,1.1fr) minmax(0,1fr) 44px';
const STATE_LABEL = { pending: 'Awaiting approval', rejected: 'Rejected', none: 'No access' };
const APPROVAL_TONE = { APPROVED: 'ok', PENDING: 'warn', REJECTED: 'danger' };

export default function UsersPage() {
  const { users, loading, error, load, busy, approve, changeRole, changeStatus } = useSuperAdmin();
  const meId = getSession()?.user?.userId;

  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const [confirm, setConfirm] = useState(null); // { user, kind, value }

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return users.filter((u) => {
      const role = approvedRole(u);
      if (roleFilter !== 'all' && (roleFilter === 'NONE' ? role : role !== roleFilter)) return false;
      if (statusFilter !== 'all' && u.accountStatus !== statusFilter) return false;
      if (!term) return true;
      return [fullName(u), u.email, u.mobile].some((v) => v && v.toLowerCase().includes(term));
    });
  }, [users, q, roleFilter, statusFilter]);

  if (error) return <ErrorState message={error} onRetry={() => load()} />;

  function describe(c) {
    const name = fullName(c.user);
    if (c.kind === 'role') {
      const from = approvedRole(c.user);
      const base = from
        ? `Change ${name} from ${ROLE_LABEL[from]} to ${ROLE_LABEL[c.value]}?`
        : `Give ${name} the ${ROLE_LABEL[c.value]} role?`;
      const extra = c.value === 'SUPER_ADMIN'
        ? ' A super admin has full control, including over other users.'
        : ' Their active sessions end now, so they must sign in again.';
      return base + extra;
    }
    return c.value === 'ACTIVE'
      ? `Re-activate ${name}'s account? They will be able to sign in again.`
      : `${c.value === 'DISABLED' ? 'Disable' : 'Lock'} ${name}'s account? They are signed out now and cannot sign in until you re-activate it.`;
  }

  async function runConfirm() {
    const { user, kind, value } = confirm;
    if (kind === 'status') await changeStatus(user, value);
    else if (approvedRole(user)) await changeRole(user, value);
    else await approve(user, value);
    setConfirm(null);
  }

  const roleOptions = (u) => [
    ...(approvedRole(u) ? [] : [{ value: '', label: STATE_LABEL[registrationState(u)] || 'No access', disabled: true }]),
    ...ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] })),
  ];

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Users</h1>
          <p className="page__sub">Change who can do what. Role and status changes take effect immediately.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => load()} disabled={loading}>
          <FiRefreshCw aria-hidden="true" style={{ marginRight: 8 }} /> Refresh
        </Button>
      </div>

      <div className="toolbar">
        <TextField
          label="Search" type="search" placeholder="Name, email or mobile" value={q}
          onChange={(e) => setQ(e.target.value)}
          endAdornment={<span style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, color: 'var(--mute)' }}><FiSearch aria-hidden="true" /></span>}
        />
        <Select label="Role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}
          options={[{ value: 'all', label: 'All roles' }, ...ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] })), { value: 'NONE', label: 'No access' }]} />
        <Select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          options={[{ value: 'all', label: 'All statuses' }, ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))]} />
      </div>

      <section className="panel" aria-live="polite">
        {loading ? (
          <div className="skels"><Skeleton height={64} /><Skeleton height={64} /><Skeleton height={64} /></div>
        ) : shown.length === 0 ? (
          <EmptyState icon={<FiUsers />} title="No users match" text="Try a different search or clear a filter." />
        ) : (
          <ul className="list" style={{ '--cols': COLS }}>
            <li className="list__head" aria-hidden="true">
              <span>Person</span><span>Role</span><span>Status</span><span>Joined</span><span />
            </li>
            {shown.map((u) => {
              const isMe = u.userId === meId;
              const working = Boolean(busy[u.userId]);
              const expanded = open === u.userId;
              const role = approvedRole(u);
              return (
                <li key={u.userId} className="item">
                  <div className="row">
                    <div className="person">
                      <span className="avatar" aria-hidden="true">{initials(u)}</span>
                      <div style={{ minWidth: 0 }}>
                        <div className="person__name">
                          {fullName(u)}
                          {isMe && <Badge tone="info">You</Badge>}
                          {!u.emailVerifiedAt && <Badge tone="warn">Unverified</Badge>}
                        </div>
                        <div className="person__mail">{u.email}</div>
                      </div>
                    </div>
                    <div>
                      <span className="cell-label">Role</span>
                      <Select label={`Role for ${fullName(u)}`} hideLabel value={role || ''}
                        options={roleOptions(u)} disabled={isMe || working}
                        title={isMe ? 'You cannot change your own role' : undefined}
                        onChange={(e) => setConfirm({ user: u, kind: 'role', value: e.target.value })} />
                    </div>
                    <div>
                      <span className="cell-label">Status</span>
                      <Select label={`Status for ${fullName(u)}`} hideLabel value={u.accountStatus}
                        options={Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))}
                        disabled={isMe || working}
                        title={isMe ? 'You cannot change your own status' : undefined}
                        onChange={(e) => setConfirm({ user: u, kind: 'status', value: e.target.value })} />
                    </div>
                    <div>
                      <span className="cell-label">Joined</span>
                      <span className="small">{formatDate(u.createdAt)}</span>
                    </div>
                    <button type="button" className="expand" aria-expanded={expanded}
                      aria-label={`${expanded ? 'Hide' : 'Show'} role history for ${fullName(u)}`}
                      onClick={() => setOpen(expanded ? null : u.userId)}>
                      {expanded ? <FiChevronUp aria-hidden="true" /> : <FiChevronDown aria-hidden="true" />}
                    </button>
                  </div>

                  {expanded && (
                    <div className="history">
                      <ul aria-label={`Role history for ${fullName(u)}`}>
                        {u.roles.length === 0 && <li className="muted small">No role requests yet.</li>}
                        {u.roles.map((r, i) => (
                          <li key={`${r.roleName}-${i}`}>
                            <strong>{ROLE_LABEL[r.roleName] || r.roleName}</strong>
                            <Badge tone={APPROVAL_TONE[r.approvalStatus]}>{r.approvalStatus.toLowerCase()}</Badge>
                            <span className="muted small">requested {formatDateTime(r.requestedAt)}</span>
                            {r.rejectionReason && <span className="muted small">· {r.rejectionReason}</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {!loading && shown.length > 0 && (
          <div className="pager"><span className="muted small">Showing {shown.length} of {users.length}</span></div>
        )}
      </section>

      {confirm && (
        <ConfirmDialog
          title={confirm.kind === 'role' ? 'Change role' : 'Change account status'}
          message={describe(confirm)}
          confirmLabel={confirm.kind === 'role' ? 'Change role' : confirm.value === 'ACTIVE' ? 'Re-activate' : confirm.value === 'DISABLED' ? 'Disable account' : 'Lock account'}
          tone={confirm.kind === 'status' && confirm.value !== 'ACTIVE' ? 'danger' : 'primary'}
          onConfirm={runConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
