import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiActivity, FiArrowLeft, FiCompass, FiExternalLink, FiGithub, FiImage, FiMaximize2, FiMessageCircle, FiTarget, FiTrendingUp, FiX } from 'react-icons/fi';
import { usePortfolio } from '../PortfolioContext';
import { mediaSrc } from '../publicApi';
import { monthYear } from '../format';
import ThemedImage from '../ThemedImage';
import { PageState } from './HomePage';

const span = (p) => [monthYear(p.startDate), monthYear(p.endDate)].filter(Boolean).join(' to ');

// A section heading with a small icon in front.
const Heading = ({ icon: Icon, children }) => (
  <h2 className="hd"><span className="hd__ico" aria-hidden="true"><Icon /></span>{children}</h2>
);

// One image. When a light version exists, both are rendered and CSS shows the one that matches the site theme.
function Shot({ m, alt }) {
  const main = mediaSrc(m.mediaUrl);
  if (!m.lightMediaUrl) return <img className="shot__any" src={main} alt={alt} loading="lazy" />;
  return (
    <>
      <img className="shot__d" src={main} alt={alt} loading="lazy" />
      <img className="shot__l" src={mediaSrc(m.lightMediaUrl)} alt={alt} loading="lazy" />
    </>
  );
}

function Lightbox({ m, alt, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <button ref={closeRef} type="button" className="lb__x" onClick={onClose} aria-label="Close"><FiX aria-hidden="true" /></button>
      <figure onClick={(e) => e.stopPropagation()}>
        <Shot m={m} alt={alt} />
        {m.caption && <figcaption>{m.caption}</figcaption>}
      </figure>
    </div>
  );
}

export default function ProjectPage() {
  const { projectId } = useParams();
  const { status, profile, data } = usePortfolio();
  const [zoom, setZoom] = useState(null);
  const p = (data.projects || []).find((x) => String(x.projectId) === projectId);

  useEffect(() => {
    if (p) document.title = `${p.title}, ${profile?.fullName || 'Project'}`;
  }, [p, profile]);

  if (status !== 'ready' || !profile) return <PageState />;

  if (!p) {
    return (
      <div className="wrap wrap--narrow state state--msg">
        <h1>Project not found</h1>
        <p>This project may have been moved or is not published.</p>
        <Link to="/#projects" className="pub-btn">Back to projects</Link>
      </div>
    );
  }

  const images = (p.projectMedia || []).filter((m) => (m.mimeType || '').startsWith('image/'));
  const metrics = p.impactMetrics || [];
  const tech = p.technologies || [];
  const cover = mediaSrc(p.thumbnailUrl);
  const coverLight = mediaSrc(p.thumbnailLightUrl);
  const steps = [['The challenge', p.problemStatement, FiTarget], ['The approach', p.solutionSummary, FiCompass], ['The outcome', p.impactSummary, FiTrendingUp]]
    .filter(([, t]) => t);

  return (
    <section className="page proj">
      <div className="wrap wrap--proj">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span>
          <Link to="/#projects">Projects</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{p.title}</span>
        </nav>

        <header className="proj__head">
          <h1 className="page__title">{p.title}{p.featured && <span className="pill">Featured</span>}</h1>
          {span(p) && <p className="muted">{span(p)}</p>}
          {p.description && <p className="page__lead">{p.description}</p>}
          {tech.length > 0 && (
            <ul className="chips" aria-label="Technologies">
              {tech.map((t, i) => <li key={t.technologyName} className={`chip ${i % 2 ? 't2' : ''}`}>{t.technologyName}</li>)}
            </ul>
          )}
          {(p.projectUrl || p.githubUrl) && (
            <div className="proj__links">
              {p.projectUrl && <a className="pub-btn pub-btn--sm" href={p.projectUrl} target="_blank" rel="noreferrer"><FiExternalLink aria-hidden="true" /> Live</a>}
              {p.githubUrl && <a className="pub-btn pub-btn--sm" href={p.githubUrl} target="_blank" rel="noreferrer"><FiGithub aria-hidden="true" /> Code</a>}
            </div>
          )}
        </header>

        {metrics.length > 0 && (
          <section className="proj__glance" aria-label="At a glance">
            <Heading icon={FiActivity}>At a glance</Heading>
            <ul className="metrics-row metrics-row--big">
              {metrics.map((m) => (
                <li key={m.impactMetricId}><strong>{m.metricValue}{m.metricUnit ? <small> {m.metricUnit}</small> : null}</strong><span>{m.metricLabel}</span></li>
              ))}
            </ul>
          </section>
        )}

        <ThemedImage className="proj__cover" dark={cover} light={coverLight} />

        {steps.map(([h, t, Icon]) => (
          <section key={h} className="proj__sec"><Heading icon={Icon}>{h}</Heading><p>{t}</p></section>
        ))}

        {images.length > 0 && (
          <section className="proj__sec" aria-label="Diagrams and screenshots">
            <Heading icon={FiImage}>Diagrams and screenshots</Heading>
            <ul className="shots">
              {images.map((m) => {
                const alt = m.caption || `${p.title} image`;
                return (
                  <li key={m.projectMediaId}>
                    <figure>
                      <button type="button" className="shot" onClick={() => setZoom({ m, alt })} aria-label={`Enlarge: ${alt}`}>
                        <Shot m={m} alt={alt} />
                        <span className="shot__zoom" aria-hidden="true"><FiMaximize2 /> Enlarge</span>
                      </button>
                      {m.caption && <figcaption>{m.caption}</figcaption>}
                    </figure>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="proj__cta">
          <Heading icon={FiMessageCircle}>Want something similar?</Heading>
          <p>Tell me what you are working on and I will get back to you.</p>
          <Link to="/#contact" className="pub-btn pub-btn--solid">Get in touch</Link>
        </section>

        <Link to="/#projects" className="inline-link"><FiArrowLeft aria-hidden="true" /> All projects</Link>
      </div>
      {zoom && <Lightbox m={zoom.m} alt={zoom.alt} onClose={() => setZoom(null)} />}
    </section>
  );
}
