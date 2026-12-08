import { useEffect, useId, useRef, useState } from 'react';
import { FiUpload } from 'react-icons/fi';
import { media, mediaSrc } from '../../../services/api/adminApi';
import { parseError } from '../../../services/api/client';
import { useToast } from '../../../components/feedback/ToastProvider';

const isImage = (m) => (m.mimeType || '').startsWith('image/');

// Pick a file from the media library, or upload a new one and pick it straight away.
export default function MediaField({ label, value, onChange, kind = 'image' }) {
  const id = useId();
  const toast = useToast();
  const input = useRef(null);
  const [items, setItems] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let live = true;
    media.list().then((l) => { if (live) setItems(l || []); }).catch(() => {});
    return () => { live = false; };
  }, []);

  const usable = items.filter((m) => m.isActive !== false && (kind === 'image' ? isImage(m) : !isImage(m)));
  const current = items.find((m) => String(m.mediaId) === String(value));

  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const saved = await media.upload(file, file.name);
      setItems((p) => [saved, ...p]);
      onChange(String(saved.mediaId));
      toast.success?.('File uploaded');
    } catch (ex) {
      toast.error?.(parseError(ex).message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mf">
      <label htmlFor={id}>{label}</label>
      <div className="mf__row">
        {current && isImage(current) && <img className="mf__thumb" src={mediaSrc(current.fileUrl)} alt="" />}
        <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">None</option>
          {usable.map((m) => <option key={m.mediaId} value={m.mediaId}>{m.fileName}</option>)}
          {value && !current && <option value={value}>File #{value}</option>}
        </select>
        <button type="button" className="mf__btn" onClick={() => input.current?.click()} disabled={uploading}>
          <FiUpload aria-hidden="true" /> {uploading ? 'Uploading…' : 'Upload'}
        </button>
        <input ref={input} type="file" hidden onChange={upload}
               accept={kind === 'image' ? 'image/*' : '.pdf,.doc,.docx'} />
      </div>
    </div>
  );
}
