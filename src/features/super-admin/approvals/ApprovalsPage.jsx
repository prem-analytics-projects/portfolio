import { useState } from 'react';
import { FiCheck, FiMail, FiRefreshCw, FiUserCheck, FiX } from 'react-icons/fi';
import Badge from '../../../components/common/Badge/Badge';
import Button from '../../../components/common/Button/Button';
import EmptyState from '../../../components/common/EmptyState/EmptyState';
import SegmentedTabs from '../../../components/common/SegmentedTabs/SegmentedTabs';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import ErrorState from '../../../components/feedback/ErrorState';
import { fullName, initials, pendingSince, registrationState, rejectionReason } from '../../../utils/userHelpers';
import { formatDate } from '../../../utils/format';
import { useSuperAdmin } from '../SuperAdminContext';
import ApproveDialog from './ApproveDialog';
import RejectDialog from './RejectDialog';
import '../superAdmin.css';

const COLS = 'minmax(0,2.2fr) minmax(0,1.3fr) minmax(0,1fr) auto';

export default function ApprovalsPage() {
  const { users, loading, error, load, busy, approve, reject } = useSuperAdmin();
  const [tab, setTab] = useState('pending');
  const [dialog, setDialog] = useState(null); // { kind: 'approve' | 'reject', user }

  if (error) return <ErrorState message={error} onRetry={() => load()} />;

  const pending = users.filter((u) => registrationState(u) === 'pending');
  const rejected = users.filter((u) => registrationState(u) === 'rejected');
  const list = tab === 'pending' ? pending : rejected;
  const close = () => setDialog(null);

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Approvals</h1>
          <p className="page__sub">Decide who gets access to the panel. People must verify their email first.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => load()} disabled={loading}>
          <FiRefreshCw aria-hidden="true" style={{ marginRight: 8 }} /> Refresh
        </Button>
      </div>

      <SegmentedTabs
        label="Approval status"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'pending', label: `Waiting (${pending.length})` },
          { value: 'rejected', label: `Rejected (${rejected.length})` },
        ]}
      />

      <section className="panel" aria-live="polite">
        {loading ? (
          <div className="skels"><Skeleton height={56} /><Skeleton height={56} /><Skeleton height={56} /></div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={<FiUserCheck />}
            title={tab === 'pending' ? 'Nothing waiting' : 'No rejected requests'}
            text={tab === 'pending' ? 'New sign-ups that need a decision will appear here.' : 'People you reject will be listed here with the reason.'}
          />
        ) : (
          <ul className="list" style={{ '--cols': COLS }}>
            <li className="list__head" aria-hidden="true">
              <span>Person</span><span>Contact</span><span>{tab === 'pending' ? 'Requested' : 'Reason'}</span><span>Actions</span>
            </li>
            {list.map((u) => {
              const working = Boolean(busy[u.userId]);
              return (
                <li key={u.userId} className="item">
                  <div className="row">
                    <div className="person">
                      <span className="avatar" aria-hidden="true">{initials(u)}</span>
                      <div>
                        <div className="person__name">{fullName(u)}</div>
                        <div className="person__mail">{u.email}</div>
                      </div>
                    </div>
                    <div>
                      <span className="cell-label">Contact</span>
                      <div className="small">{u.mobile || 'No mobile'}</div>
                      {u.emailVerifiedAt
                        ? <Badge tone="ok" icon={<FiMail aria-hidden="true" />}>Email verified</Badge>
                        : <Badge tone="warn" icon={<FiMail aria-hidden="true" />}>Email not verified</Badge>}
                    </div>
                    <div>
                      <span className="cell-label">{tab === 'pending' ? 'Requested' : 'Reason'}</span>
                      <div className="small">
                        {tab === 'pending' ? formatDate(pendingSince(u)) : rejectionReason(u) || 'No reason given'}
                      </div>
                    </div>
                    <div className="row__actions">
                      <Button size="sm" onClick={() => setDialog({ kind: 'approve', user: u })} disabled={working}>
                        <FiCheck aria-hidden="true" style={{ marginRight: 6 }} />{tab === 'pending' ? 'Approve' : 'Approve now'}
                      </Button>
                      {tab === 'pending' && (
                        <Button size="sm" variant="danger" onClick={() => setDialog({ kind: 'reject', user: u })} disabled={working}>
                          <FiX aria-hidden="true" style={{ marginRight: 6 }} />Reject
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {dialog?.kind === 'approve' && <ApproveDialog user={dialog.user} onApprove={approve} onClose={close} />}
      {dialog?.kind === 'reject' && <RejectDialog user={dialog.user} onReject={reject} onClose={close} />}
    </div>
  );
}
