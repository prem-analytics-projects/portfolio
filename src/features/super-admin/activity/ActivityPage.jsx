import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiActivity, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import Badge from '../../../components/common/Badge/Badge';
import Button from '../../../components/common/Button/Button';
import EmptyState from '../../../components/common/EmptyState/EmptyState';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import TextField from '../../../components/common/TextField/TextField';
import ErrorState from '../../../components/feedback/ErrorState';
import { fetchActivityLogs } from '../../../services/api/superAdminApi';
import { parseError } from '../../../services/api/client';
import { fullName } from '../../../utils/userHelpers';
import { formatDateTime } from '../../../utils/format';
import { useSuperAdmin } from '../SuperAdminContext';
import '../superAdmin.css';
import './ActivityPage.css';

const SIZE = 10;
const COLS = 'minmax(0,1.2fr) minmax(0,.9fr) minmax(0,1.6fr) minmax(0,1.2fr) 44px';
const tone = (a = '') => (/delete|remove|reject/i.test(a) ? 'danger' : /create|insert|approve/i.test(a) ? 'ok' : 'info');

export default function ActivityPage() {
  const { users } = useSuperAdmin();
  const [draft, setDraft] = useState({ action: '', tableName: '' });
  const [filters, setFilters] = useState({ action: '', tableName: '' });
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);

  const names = useMemo(() => Object.fromEntries(users.map((u) => [u.userId, fullName(u)])), [users]);

  const fetchPage = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, size: SIZE };
      if (filters.action.trim()) params.action = filters.action.trim();
      if (filters.tableName.trim()) params.tableName = filters.tableName.trim();
      setData(await fetchActivityLogs(params));
    } catch (ex) {
      setError(parseError(ex).message);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { fetchPage(); }, [fetchPage]);

  function apply(e) {
    e.preventDefault();
    setPage(0);
    setFilters(draft);
  }

  const rows = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.totalElements ?? rows.length;

  return (
    <div className="page">
      <div className="page__head">
        <div>
          <h1>Activity</h1>
          <p className="page__sub">A record of who changed what. Open a row to see the values before and after.</p>
        </div>
      </div>

      <form className="toolbar" onSubmit={apply}>
        <TextField label="Action" placeholder="e.g. UPDATE" value={draft.action} onChange={(e) => setDraft((d) => ({ ...d, action: e.target.value }))} />
        <TextField label="Table" placeholder="e.g. blogs" value={draft.tableName} onChange={(e) => setDraft((d) => ({ ...d, tableName: e.target.value }))} />
        <Button type="submit" variant="ghost">Apply filters</Button>
      </form>

      <section className="panel" aria-live="polite">
        {error ? (
          <ErrorState message={error} onRetry={fetchPage} />
        ) : loading ? (
          <div className="skels"><Skeleton height={48} /><Skeleton height={48} /><Skeleton height={48} /></div>
        ) : rows.length === 0 ? (
          <EmptyState icon={<FiActivity />} title="No activity yet" text="Changes made in the panel will be recorded here." />
        ) : (
          <ul className="list" style={{ '--cols': COLS }}>
            <li className="list__head" aria-hidden="true"><span>When</span><span>Action</span><span>What</span><span>Who</span><span /></li>
            {rows.map((log) => {
              const expanded = open === log.logId;
              return (
                <li key={log.logId} className="item">
                  <div className="row">
                    <div><span className="cell-label">When</span><span className="small">{formatDateTime(log.createdAt)}</span></div>
                    <div><span className="cell-label">Action</span><Badge tone={tone(log.action)}>{log.action}</Badge></div>
                    <div>
                      <span className="cell-label">What</span>
                      <span className="small">{[log.schemaName, log.tableName].filter(Boolean).join('.')}{log.recordId != null && ` #${log.recordId}`}</span>
                    </div>
                    <div>
                      <span className="cell-label">Who</span>
                      <span className="small">{log.userId == null ? 'System' : names[log.userId] || `User #${log.userId}`}</span>
                    </div>
                    <button type="button" className="expand" aria-expanded={expanded}
                      aria-label={`${expanded ? 'Hide' : 'Show'} details for log ${log.logId}`}
                      onClick={() => setOpen(expanded ? null : log.logId)}>
                      {expanded ? <FiChevronUp aria-hidden="true" /> : <FiChevronDown aria-hidden="true" />}
                    </button>
                  </div>
                  {expanded && (
                    <div className="history act-diff">
                      <div><h3>Before</h3><pre>{log.oldValues ? JSON.stringify(log.oldValues, null, 2) : 'Nothing recorded'}</pre></div>
                      <div><h3>After</h3><pre>{log.newValues ? JSON.stringify(log.newValues, null, 2) : 'Nothing recorded'}</pre></div>
                      {(log.ipAddress || log.userAgent) && (
                        <p className="muted small act-meta">{[log.ipAddress, log.userAgent].filter(Boolean).join(' · ')}</p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {!error && !loading && rows.length > 0 && (
          <div className="pager">
            <span className="muted small">{total} entries · page {page + 1} of {Math.max(1, totalPages)}</span>
            <div className="row__actions">
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>Previous</Button>
              <Button variant="ghost" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page + 1 >= totalPages}>Next</Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
