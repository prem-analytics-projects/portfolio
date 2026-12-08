import { useState } from 'react';
import { FiExternalLink, FiGithub } from 'react-icons/fi';
import Reveal from '../Reveal';
import Modal from '../../../components/feedback/Modal';
import { mediaSrc } from '../publicApi';
import { monthYear } from '../format';

const span = (p) => [monthYear(p.startDate), monthYear(p.endDate)].filter(Boolean).join(' to ');

function Links({ p }) {
  return (
    <>
      {p.projectUrl && <a className="pub-btn pub-btn--sm" href={p.projectUrl} target="_blank" rel="noreferrer"><FiExternalLink aria-hidden="true" /> Live</a>}
      {p.githubUrl && <a className="pub-btn pub-btn--sm" href={p.githubUrl} target="_blank" rel="noreferrer"><FiGithub aria-hidden="true" /> Code</a>}
    </>
  );
}

function Detail({ p, onClose }) {
  const gallery = (p.projectMedia || []).filter((m) => (m.mimeType || '').startsWith('image/'));
  return (
    <Modal title={p.title} onClose={onClose} wide footer={<button type="button" className="pub-btn" onClick={onClose}>Close</button>}>
      <div className="case">
        {span(p) && <p className="muted">{span(p)}</p>}
        {p.description && <p>{p.description}</p>}
        {[['The problem', p.problemStatement], ['The solution', p.solutionSummary], ['The impact', p.impactSummary]]
          .filter(([, t]) => t).map(([h, t]) => (<section key={h}><h3>{h}</h3><p>{t}</p></section>))}
        {(p.impactMetrics || []).length > 0 && (
          <ul className="metrics-row">
            {p.impactMetrics.map((m) => (
              <li key={m.impactMetricId}><strong>{m.metricValue}{m.metricUnit ? <small> {m.metricUnit}</small> : null}</strong><span>{m.metricLabel}</span></li>
            ))}
          </ul>
        )}
        {gallery.length > 0 && (
          <ul className="case__gallery">
            {gallery.map((m) => (
              <li key={m.projectMediaId}><img src={mediaSrc(m.mediaUrl)} alt={m.caption || p.title} loading="lazy" />{m.caption && <span>{m.caption}</span>}</li>
            ))}
          </ul>
        )}
        <div className="case__links"><Links p={p} /></div>
      </div>
    </Modal>
  );
}

export default function Projects({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <section id="projects" aria-labelledby="proj-h">
      <Reveal className="wrap">
        <h2 id="proj-h">Projects</h2>
        <div className="grid grid--wide">
          {items.map((p) => {
            const thumb = mediaSrc(p.thumbnailUrl);
            const metrics = (p.impactMetrics || []).slice(0, 3);
            return (
              <article key={p.projectId} className="card project">
                {thumb && <img className="project__img" src={thumb} alt="" loading="lazy" />}
                <h3>{p.title}{p.featured && <span className="pill">Featured</span>}</h3>
                {span(p) && <div className="tag">{span(p)}</div>}
                {(p.description || p.impactSummary) && <p className="project__text">{p.description || p.impactSummary}</p>}
                {metrics.length > 0 && (
                  <ul className="metrics-row">
                    {metrics.map((m) => (
                      <li key={m.impactMetricId}><strong>{m.metricValue}{m.metricUnit ? <small> {m.metricUnit}</small> : null}</strong><span>{m.metricLabel}</span></li>
                    ))}
                  </ul>
                )}
                {(p.technologies || []).length > 0 && (
                  <ul className="chips">{p.technologies.map((t, i) => <li key={t.technologyName} className={`chip ${i % 2 ? 't2' : ''}`}>{t.technologyName}</li>)}</ul>
                )}
                <div className="project__actions">
                  <button type="button" className="pub-btn pub-btn--sm pub-btn--solid" onClick={() => setOpen(p)}>Read the case study</button>
                  <Links p={p} />
                </div>
              </article>
            );
          })}
        </div>
      </Reveal>
      {open && <Detail p={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
