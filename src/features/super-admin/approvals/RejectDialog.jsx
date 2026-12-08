import { useId, useState } from 'react';
import Modal from '../../../components/feedback/Modal';
import Button from '../../../components/common/Button/Button';
import { fullName } from '../../../utils/userHelpers';

export default function RejectDialog({ user, onReject, onClose }) {
  const id = useId();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    const ok = await onReject(user, reason.trim());
    setBusy(false);
    if (ok) onClose();
  }

  return (
    <Modal
      title={`Reject ${fullName(user)}`}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button variant="danger" onClick={submit} loading={busy}>Reject</Button>
        </>
      }
    >
      <p>They will not be able to use the panel. The reason is kept in their record.</p>
      <label htmlFor={id} style={{ display: 'block', margin: '0 0 6px', color: 'var(--mute)', font: '600 12px var(--font-display)' }}>Reason (optional)</label>
      <textarea
        id={id}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={300}
        rows={3}
        style={{ width: '100%', padding: 12, background: 'var(--bg)', color: 'var(--ink)', border: '1px solid var(--line)', borderRadius: 10, font: 'inherit', resize: 'vertical' }}
      />
    </Modal>
  );
}
