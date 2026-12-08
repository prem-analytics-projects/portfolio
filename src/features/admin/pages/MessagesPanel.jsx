import { useEffect, useMemo, useState, useCallback } from 'react';
import { FiMail } from 'react-icons/fi';
import Badge from '../../../components/common/Badge/Badge';
import Button from '../../../components/common/Button/Button';
import EmptyState from '../../../components/common/EmptyState/EmptyState';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import ErrorState from '../../../components/feedback/ErrorState';
import Modal from '../../../components/feedback/Modal';
import { useToast } from '../../../components/feedback/ToastProvider';
import { parseError } from '../../../services/api/client';
import { messages } from '../../../services/api/adminApi';
import { formatDateTime, timeAgo } from '../../../utils/format';

const STATUSES = ['NEW', 'READ', 'REPLIED', 'ARCHIVED', 'SPAM'];
const LABEL = { NEW: 'New', READ: 'Read', REPLIED: 'Replied', ARCHIVED: 'Archived', SPAM: 'Spam' };
const TONE = { NEW: 'info', READ: 'neutral', REPLIED: 'ok', ARCHIVED: 'neutral', SPAM: 'danger' };

export default function MessagesPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [open, setOpen] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems(await messages.list()); } catch (ex) { setError(parseError(ex).message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(
    () => items.filter((m) => filter === 'ALL' || m.messageStatus === filter)
      .sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt)),
    [items, filter]
  );

  if (loading) return <div className="cards">{[0, 1, 2].map((i) => <Skeleton key={i} height={110} radius={16} />)}</div>;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <section className="rm" aria-label="Messages">
      <div className="chips" role="group" aria-label="Filter by status">
        {['ALL', ...STATUSES].map((s) => {
          const n = s === 'ALL' ? items.length : items.filter((m) => m.messageStatus === s).length;
          return (
            <button key={s} type="button" aria-pressed={filter === s} className={`chip ${filter === s ? 'chip--on' : ''}`}
                    onClick={() => setFilter(s)}>{s === 'ALL' ? 'All' : LABEL[s]} · {n}</button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={<FiMail />} title="No messages" text="Messages sent from your public contact form appear here." />
      ) : (
        <ul className="cards cards--one">
          {shown.map((m) => (
            <li key={m.messageId} className={`acard ${m.messageStatus === 'NEW' ? 'acard--new' : ''}`}>
              <div className="acard__top">
                <div className="acard__head">
                  <h3>{m.subject || '(no subject)'}</h3>
                  <p className="muted small">{[m.senderName, m.senderEmail, m.senderPhone, timeAgo(m.receivedAt)].filter(Boolean).join(' · ')}</p>
                </div>
                <Badge tone={TONE[m.messageStatus]}>{LABEL[m.messageStatus] || m.messageStatus}</Badge>
              </div>
              <p className="acard__body acard__body--clamp">{m.message}</p>
              <div className="acard__actions"><Button variant="ghost" size="sm" onClick={() => setOpen(m)}>Open</Button></div>
            </li>
          ))}
        </ul>
      )}

      {open && <MessageModal message={open} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); load(); }} />}
    </section>
  );
}

function MessageModal({ message: m, onClose, onSaved }) {
  const toast = useToast();
  const [status, setStatus] = useState(m.messageStatus === 'NEW' ? 'READ' : m.messageStatus);
  const [notes, setNotes] = useState(m.adminNotes || '');
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await messages.update(m.messageId, { messageStatus: status, adminNotes: notes.trim() || null });
      toast.success('Message updated');
      onSaved();
    } catch (ex) {
      toast.error(parseError(ex).message);
      setBusy(false);
    }
  }

  const reply = `mailto:${m.senderEmail}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message'}`)}`;

  return (
    <Modal title={m.subject || '(no subject)'} onClose={onClose} busy={busy} wide
           footer={<><Button variant="ghost" onClick={onClose} disabled={busy}>Close</Button><Button onClick={save} loading={busy}>Save</Button></>}>
      <p className="muted small">{m.senderName} · <a href={reply}>{m.senderEmail}</a>{m.senderPhone && <> · <a href={`tel:${m.senderPhone.replace(/[^+\d]/g, '')}`}>{m.senderPhone}</a></>} · {formatDateTime(m.receivedAt)}</p>
      <p className="msg-text">{m.message}</p>
      <div className="fx-grid">
        <div className="fx">
          <label htmlFor="ms-status">Status</label>
          <select id="ms-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
          </select>
        </div>
        <div className="fx fx--full">
          <label htmlFor="ms-notes">Private notes</label>
          <textarea id="ms-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <p className="fx__msg">Only you and other admins can see these.</p>
        </div>
      </div>
      <p><a className="btn btn--ghost btn--sm" href={reply}>Reply by email</a></p>
    </Modal>
  );
}
