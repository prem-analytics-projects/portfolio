import { useState } from 'react';
import Button from '../../../components/common/Button/Button';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import ErrorState from '../../../components/feedback/ErrorState';
import { useToast } from '../../../components/feedback/ToastProvider';
import { parseError } from '../../../services/api/client';
import { profiles } from '../../../services/api/adminApi';
import { useAdmin } from '../AdminContext';
import FieldsForm from '../components/FieldsForm';
import { initialValues, requiredErrors, toPayload } from '../components/formUtils';

const fields = [
  { name: 'fullName', label: 'Full name', required: true, max: 200 },
  { name: 'professionalTitle', label: 'Professional title', max: 200, placeholder: 'Data Analytics Team Lead' },
  { name: 'email', label: 'Public email', type: 'email', max: 255 },
  { name: 'phone', label: 'Phone', type: 'tel', max: 30 },
  { name: 'location', label: 'Location', max: 255, placeholder: 'Bengaluru, India' },
  { name: 'shortDescription', label: 'Short introduction', type: 'textarea', rows: 4, full: true, hint: 'The line under your name on the home page.' },
  { name: 'profileImageId', label: 'Profile photo', type: 'media', mediaKind: 'image' },
  { name: 'resumeMediaId', label: 'Resume file', type: 'media', mediaKind: 'document' },
  { name: 'active', label: 'Show this profile on the public site', type: 'checkbox' },
];

export default function ProfilePanel() {
  const { profile, loading, error, reload, setProfile } = useAdmin();
  if (loading) return <Skeleton height={320} radius={16} />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return <ProfileForm key={profile?.profileId || 'new'} profile={profile} onSaved={setProfile} />;
}

function ProfileForm({ profile, onSaved }) {
  const toast = useToast();
  const [values, setValues] = useState(() => initialValues(fields, profile));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const setValue = (n, v) => { setValues((p) => ({ ...p, [n]: v })); setErrors((p) => (p[n] ? { ...p, [n]: '' } : p)); };

  async function submit(e) {
    e.preventDefault();
    const missing = requiredErrors(fields, values);
    if (Object.keys(missing).length) { setErrors(missing); return; }
    setBusy(true);
    setFormError('');
    try {
      const body = toPayload(fields, values);
      const saved = profile ? await profiles.update(profile.profileId, body) : await profiles.create(body);
      onSaved(saved);
      toast.success(profile ? 'Profile saved' : 'Profile created');
    } catch (ex) {
      const { message, fields: fe } = parseError(ex);
      setErrors(fe || {});
      setFormError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel panel--pad" onSubmit={submit} noValidate>
      {!profile && <p className="callout">Start here. Create your profile once, then add everything else around it.</p>}
      {formError && <p className="form-error" role="alert">{formError}</p>}
      <FieldsForm fields={fields} values={values} setValue={setValue} errors={errors} />
      <div className="form-foot"><Button type="submit" loading={busy}>{profile ? 'Save profile' : 'Create profile'}</Button></div>
    </form>
  );
}
