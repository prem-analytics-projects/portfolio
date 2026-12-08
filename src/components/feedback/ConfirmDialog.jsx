import { useState } from 'react';
import Modal from './Modal';
import Button from '../common/Button/Button';

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', tone = 'primary', onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    try { await onConfirm(); } finally { setBusy(false); }
  }

  return (
    <Modal
      title={title}
      onClose={onCancel}
      busy={busy}
      footer={
        <>
          <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Button>
          <Button variant={tone} onClick={go} loading={busy}>{confirmLabel}</Button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  );
}
