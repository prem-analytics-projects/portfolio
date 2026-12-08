import { useCallback, useEffect, useRef, useState } from 'react';
import { FiFile, FiImage, FiTrash2, FiUpload } from 'react-icons/fi';
import Button from '../../../components/common/Button/Button';
import EmptyState from '../../../components/common/EmptyState/EmptyState';
import Skeleton from '../../../components/common/Skeleton/Skeleton';
import ErrorState from '../../../components/feedback/ErrorState';
import ConfirmDialog from '../../../components/feedback/ConfirmDialog';
import { useToast } from '../../../components/feedback/ToastProvider';
import { parseError } from '../../../services/api/client';
import { media, mediaSrc } from '../../../services/api/adminApi';

const size = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round((b || 0) / 1024))} KB`);

export default function MediaPanel() {
  const toast = useToast();
  const input = useRef(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems((await media.list()) || []); } catch (ex) { setError(parseError(ex).message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function onFiles(e) {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    let done = 0;
    for (const f of files) {
      try { await media.upload(f, f.name); done += 1; } catch (ex) { toast.error(`${f.name}: ${parseError(ex).message}`); }
    }
    setUploading(false);
    if (done) toast.success(done === 1 ? 'File uploaded' : `${done} files uploaded`);
    load();
  }

  async function remove() {
    try { await media.remove(deleting.mediaId); toast.success('File removed'); } catch (ex) { toast.error(parseError(ex).message); }
    setDeleting(null);
    load();
  }

  const live = items.filter((m) => m.isActive !== false);

  return (
    <section className="rm" aria-label="Media library">
      <div className="rm__head">
        <p className="muted">Images and documents you can attach to your profile, projects and posts. Up to 10 MB each.</p>
        <Button size="sm" onClick={() => input.current?.click()} loading={uploading}>
          <FiUpload aria-hidden="true" style={{ marginRight: 6 }} /> Upload files
        </Button>
        <input ref={input} type="file" multiple hidden onChange={onFiles} />
      </div>

      {loading ? (
        <div className="cards cards--media">{[0, 1, 2, 3].map((i) => <Skeleton key={i} height={190} radius={16} />)}</div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : live.length === 0 ? (
        <EmptyState icon={<FiImage />} title="No files yet" text="Upload a profile photo, a resume or project screenshots." />
      ) : (
        <ul className="cards cards--media">
          {live.map((m) => (
            <li key={m.mediaId} className="acard acard--media">
              <div className="mthumb">
                {(m.mimeType || '').startsWith('image/')
                  ? <img src={mediaSrc(m.fileUrl)} alt={m.altText || m.fileName} loading="lazy" />
                  : <FiFile aria-hidden="true" />}
              </div>
              <h3 className="mname" title={m.fileName}>{m.fileName}</h3>
              <p className="muted small">{m.fileType} · {size(m.fileSize)}</p>
              <div className="acard__actions">
                <a className="btn btn--ghost btn--sm" href={mediaSrc(m.fileUrl)} target="_blank" rel="noreferrer">Open</a>
                <Button variant="danger" size="sm" onClick={() => setDeleting(m)} aria-label={`Remove ${m.fileName}`}><FiTrash2 aria-hidden="true" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {deleting && (
        <ConfirmDialog title="Remove this file?" tone="danger" confirmLabel="Remove"
                       message={`"${deleting.fileName}" will leave the library. Anything using it will lose the file.`}
                       onConfirm={remove} onCancel={() => setDeleting(null)} />
      )}
    </section>
  );
}
