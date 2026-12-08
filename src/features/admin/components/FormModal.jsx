import { useState } from 'react';
import Modal from '../../../components/feedback/Modal';
import Button from '../../../components/common/Button/Button';
import FieldsForm from './FieldsForm';
import { initialValues, requiredErrors, slugify } from './formUtils';
import { parseError } from '../../../services/api/client';

export default function FormModal({ title, fields, item, defaults, lookups, onSubmit, onClose, submitLabel = 'Save' }) {
  const [values, setValues] = useState(() => initialValues(fields, item, defaults));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const setValue = (name, v) => {
    setValues((p) => ({ ...p, [name]: v }));
    setErrors((p) => (p[name] ? { ...p, [name]: '' } : p));
  };

  async function submit(e) {
    e.preventDefault();
    const next = { ...values };
    // A post's address is created from its title when left empty.
    fields.forEach((f) => { if (f.slugFrom && !String(next[f.name] || '').trim()) next[f.name] = slugify(next[f.slugFrom]); });
    const missing = requiredErrors(fields, next);
    if (Object.keys(missing).length) { setValues(next); setErrors(missing); return; }

    setBusy(true);
    setFormError('');
    try {
      await onSubmit(next);
    } catch (ex) {
      const { message, fields: fe } = parseError(ex);
      setErrors(fe || {});
      setFormError(message);
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose} busy={busy} wide
           footer={
             <>
               <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
               <Button type="submit" form="admin-form" loading={busy}>{submitLabel}</Button>
             </>
           }>
      <form id="admin-form" onSubmit={submit} noValidate>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <FieldsForm fields={fields} values={values} setValue={setValue} errors={errors} lookups={lookups} />
      </form>
    </Modal>
  );
}
