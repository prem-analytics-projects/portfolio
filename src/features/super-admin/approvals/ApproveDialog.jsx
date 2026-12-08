import { useState } from 'react';
import Modal from '../../../components/feedback/Modal';
import Button from '../../../components/common/Button/Button';
import Select from '../../../components/common/Select/Select';
import { fullName } from '../../../utils/userHelpers';

const OPTIONS = [
  { value: 'EDITOR', label: 'Editor: writes blog posts' },
  { value: 'ADMIN', label: 'Admin: manages portfolio content' },
  { value: 'USER', label: 'User: no panel access' },
];

export default function ApproveDialog({ user, onApprove, onClose }) {
  const [role, setRole] = useState('EDITOR');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    const ok = await onApprove(user, role);
    setBusy(false);
    if (ok) onClose();
  }

  return (
    <Modal
      title={`Approve ${fullName(user)}`}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button onClick={submit} loading={busy}>Approve</Button>
        </>
      }
    >
      <p>Choose what {user.firstName} can do. You can change this any time from the Users page.</p>
      <Select label="Role" value={role} onChange={(e) => setRole(e.target.value)} options={OPTIONS} />
    </Modal>
  );
}
