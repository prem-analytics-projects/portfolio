import { useState } from 'react';
import Button from '../../../components/common/Button/Button';
import FieldsForm from './FieldsForm';
import { initialValues, requiredErrors, slugify } from './formUtils';
import { parseError } from '../../../services/api/client';

// The add / edit form that sits above the cards. Give it a new `key` to reset it.
export default function InlineForm({ title, fields, item, defaults, lookups, onSubmit, onCancel, submitLabel }) {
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
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel panel--pad inline-form" onSubmit={submit} noValidate aria-label={title}>
      <h2>{title}</h2>
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <FieldsForm fields={fields} values={values} setValue={setValue} errors={errors} lookups={lookups} />
      <div className="form-foot">
        {item && <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Button>}
        <Button type="submit" loading={busy}>{submitLabel}</Button>
      </div>
    </form>
  );
}
