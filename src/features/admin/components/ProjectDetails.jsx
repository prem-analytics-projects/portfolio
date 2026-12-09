import { useEffect, useState } from 'react';
import { FiLayers, FiPlus, FiX } from 'react-icons/fi';
import Modal from '../../../components/feedback/Modal';
import Button from '../../../components/common/Button/Button';
import { useToast } from '../../../components/feedback/ToastProvider';
import { parseError } from '../../../services/api/client';
import { mediaSrc, projectGallery, projectLinks, resources } from '../../../services/api/adminApi';
import MediaField from './MediaField';

// Technologies and result numbers for one project.
export default function ProjectDetails({ project, onChanged }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <FiLayers aria-hidden="true" style={{ marginRight: 6 }} /> Details
      </Button>
      {open && <DetailsModal project={project} onClose={() => { setOpen(false); onChanged?.(); }} />}
    </>
  );
}

function DetailsModal({ project, onClose }) {
  const toast = useToast();
  const id = project.projectId;
  const techApi = projectLinks.technologies(id);
  const metricApi = projectLinks.metrics(id);
  const galleryApi = projectGallery(id);

  const [techs, setTechs] = useState(project.technologies || []);
  const [metrics, setMetrics] = useState(project.impactMetrics || []);
  const [all, setAll] = useState([]);
  const [pick, setPick] = useState('');
  const [newTech, setNewTech] = useState('');
  const [metric, setMetric] = useState({ metricLabel: '', metricValue: '', metricUnit: '' });
  const [gallery, setGallery] = useState(project.projectMedia || []);
  const [shot, setShot] = useState({ mediaId: '', lightMediaId: '', caption: '' });
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const [t, m, g] = await Promise.all([techApi.list(), metricApi.list(), galleryApi.list()]);
    setTechs(t || []);
    setMetrics(m || []);
    setGallery(g || []);
  };

  useEffect(() => {
    resources.technologies.list().then((l) => setAll(l || [])).catch(() => {});
    refresh().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run(fn, ok) {
    setBusy(true);
    try { await fn(); await refresh(); if (ok) toast.success(ok); }
    catch (ex) { toast.error(parseError(ex).message); }
    finally { setBusy(false); }
  }

  const free = all.filter((t) => !techs.some((x) => x.technologyId === t.technologyId));

  async function addNew(e) {
    e.preventDefault();
    const name = newTech.trim();
    if (!name) return;
    await run(async () => {
      const created = await resources.technologies.create({ technologyName: name, technologyType: null });
      setAll((p) => [...p, created]);
      await techApi.add(created.technologyId);
      setNewTech('');
    }, 'Technology added');
  }

  async function addMetric(e) {
    e.preventDefault();
    if (!metric.metricLabel.trim() || !metric.metricValue.trim()) {
      toast.error('A result needs a label and a value.');
      return;
    }
    await run(async () => {
      await metricApi.add({
        metricLabel: metric.metricLabel.trim(), metricValue: metric.metricValue.trim(),
        metricUnit: metric.metricUnit.trim() || null, description: null, displayOrder: metrics.length, active: true,
      });
      setMetric({ metricLabel: '', metricValue: '', metricUnit: '' });
    }, 'Result added');
  }

  return (
    <Modal title={`${project.title} · details`} onClose={onClose} busy={busy} wide
           footer={<Button onClick={onClose}>Done</Button>}>
      <section className="dsec">
        <h3>Technologies</h3>
        <ul className="chips-list">
          {techs.length === 0 && <li className="muted small">None yet.</li>}
          {techs.map((t) => (
            <li key={t.technologyId} className="tag tag--x">
              {t.technologyName}
              <button type="button" aria-label={`Remove ${t.technologyName}`} disabled={busy}
                      onClick={() => run(() => techApi.remove(t.technologyId))}><FiX aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
        <div className="inline-add">
          <div className="fx">
            <label htmlFor="pd-tech">Add an existing technology</label>
            <select id="pd-tech" value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">Choose…</option>
              {free.map((t) => <option key={t.technologyId} value={t.technologyId}>{t.technologyName}</option>)}
            </select>
          </div>
          <Button size="sm" variant="ghost" disabled={!pick || busy}
                  onClick={() => run(async () => { await techApi.add(Number(pick)); setPick(''); })}>Add</Button>
        </div>
        <form className="inline-add" onSubmit={addNew}>
          <div className="fx">
            <label htmlFor="pd-new">Or create a new one</label>
            <input id="pd-new" value={newTech} onChange={(e) => setNewTech(e.target.value)} placeholder="Power BI" />
          </div>
          <Button type="submit" size="sm" variant="ghost" disabled={!newTech.trim() || busy}>
            <FiPlus aria-hidden="true" style={{ marginRight: 4 }} /> Create
          </Button>
        </form>
      </section>

      <section className="dsec">
        <h3>Results</h3>
        <ul className="metrics">
          {metrics.length === 0 && <li className="muted small">No results yet. Add numbers such as “Report time · 40 · % faster”.</li>}
          {metrics.map((m) => (
            <li key={m.impactMetricId}>
              <strong>{m.metricValue}{m.metricUnit ? ` ${m.metricUnit}` : ''}</strong>
              <span className="muted">{m.metricLabel}</span>
              <button type="button" className="x" aria-label={`Remove ${m.metricLabel}`} disabled={busy}
                      onClick={() => run(() => metricApi.remove(m.impactMetricId))}><FiX aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
        <form className="metric-form" onSubmit={addMetric}>
          <div className="fx"><label htmlFor="pm-l">Label</label>
            <input id="pm-l" value={metric.metricLabel} onChange={(e) => setMetric({ ...metric, metricLabel: e.target.value })} placeholder="Report time" /></div>
          <div className="fx"><label htmlFor="pm-v">Value</label>
            <input id="pm-v" value={metric.metricValue} onChange={(e) => setMetric({ ...metric, metricValue: e.target.value })} placeholder="40" /></div>
          <div className="fx"><label htmlFor="pm-u">Unit</label>
            <input id="pm-u" value={metric.metricUnit} onChange={(e) => setMetric({ ...metric, metricUnit: e.target.value })} placeholder="% faster" /></div>
          <Button type="submit" size="sm" variant="ghost" disabled={busy}>Add result</Button>
        </form>
      </section>
      <section className="dsec">
        <h3>Images and diagrams</h3>
        <ul className="gallery">
          {gallery.length === 0 && <li className="muted small">No images yet.</li>}
          {gallery.map((g) => (
            <li key={g.projectMediaId}>
              {(g.mimeType || '').startsWith('image/')
                ? (g.lightMediaUrl
                  ? (
                    <span className="pair">
                      <img src={mediaSrc(g.mediaUrl)} alt={`${g.caption || g.fileName}, dark version`} title="Dark version" />
                      <img src={mediaSrc(g.lightMediaUrl)} alt={`${g.caption || g.fileName}, light version`} title="Light version" />
                    </span>
                  )
                  : <img src={mediaSrc(g.mediaUrl)} alt={g.caption || g.fileName} />)
                : <span className="muted small">{g.fileName}</span>}
              <span className="small">{g.caption || g.fileName}{g.lightMediaUrl ? ' (dark + light)' : ''}</span>
              <button type="button" className="x" aria-label={`Remove ${g.caption || g.fileName}`} disabled={busy}
                      onClick={() => run(() => galleryApi.remove(g.projectMediaId))}><FiX aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
        <p className="muted small">
          Add one image, or a diagram with two versions. Visitors in light mode see the light version, and everyone else sees the main one.
          If you add only one image, it is used in both modes.
        </p>
        <MediaField label="Main image (dark version)" value={shot.mediaId} onChange={(v) => setShot({ ...shot, mediaId: v })} kind="image" />
        <MediaField label="Light version (optional)" value={shot.lightMediaId} onChange={(v) => setShot({ ...shot, lightMediaId: v })} kind="image" />
        <form className="inline-add" onSubmit={(e) => {
          e.preventDefault();
          if (!shot.mediaId) return;
          if (shot.lightMediaId && shot.lightMediaId === shot.mediaId) {
            toast.error('The light version must be a different file from the main image.');
            return;
          }
          run(async () => {
            await galleryApi.add({
              mediaId: Number(shot.mediaId),
              lightMediaId: shot.lightMediaId ? Number(shot.lightMediaId) : null,
              caption: shot.caption.trim() || null,
              displayOrder: gallery.length,
            });
            setShot({ mediaId: '', lightMediaId: '', caption: '' });
          }, 'Image added');
        }}>
          <div className="fx"><label htmlFor="pg-c">Caption (optional)</label>
            <input id="pg-c" value={shot.caption} onChange={(e) => setShot({ ...shot, caption: e.target.value })} /></div>
          <Button type="submit" size="sm" variant="ghost" disabled={!shot.mediaId || busy}>Add image</Button>
        </form>
      </section>
    </Modal>
  );
}
