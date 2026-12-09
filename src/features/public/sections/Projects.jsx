import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiExternalLink, FiGithub, FiPlus } from 'react-icons/fi';
import Reveal from '../Reveal';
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

function ProjectCard({ p, tone }) {
  const metrics = (p.impactMetrics || []).slice(0, 3);
  const href = `/projects/${p.projectId}`;
  return (
    <li className="pc__item">
      <article className={`card project ${tone ? 'sk__card--2' : ''}`}>
        <Link className="sk__plus" to={href} aria-label={`Read the case study: ${p.title}`}><FiPlus aria-hidden="true" /></Link>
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
          <Link className="pub-btn pub-btn--sm pub-btn--solid" to={href}>Read the case study</Link>
          <Links p={p} />
        </div>
      </article>
    </li>
  );
}

const MAX_DOTS = 8; // with more projects than this, show "1 to 3 of 12" instead of one dot each

export default function Projects({ items }) {
  const rail = useRef(null);
  const [state, setState] = useState({ prev: false, next: items.length > 1, seen: [] });

  const measure = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const cards = [...el.querySelectorAll('.pc__item')];
    const left = el.scrollLeft;
    const right = left + el.clientWidth;
    // a card counts as in view when it is fully inside the row
    const seen = cards.map((c) => c.offsetLeft >= left - 4 && c.offsetLeft + c.offsetWidth <= right + 4);
    setState({ prev: left > 4, next: right < el.scrollWidth - 4, seen });
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el) return undefined;
    measure();
    // Re-measure whenever the row or its cards change size (fonts loading, window resize, data arriving).
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [measure, items.length]);

  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (dir) => {
    const el = rail.current;
    const card = el?.querySelector('.pc__item');
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + 18), behavior: calm() ? 'auto' : 'smooth' });
  };
  const goTo = (i) => {
    const el = rail.current;
    const card = el?.querySelectorAll('.pc__item')[i];
    if (card) el.scrollTo({ left: card.offsetLeft, behavior: calm() ? 'auto' : 'smooth' });
  };

  if (!items.length) return null;
  const many = items.length > MAX_DOTS;
  const first = state.seen.indexOf(true);
  const last = state.seen.lastIndexOf(true);

  return (
    <section id="projects" aria-labelledby="proj-h">
      <Reveal className="wrap">
        <h2 id="proj-h">Projects</h2>
      </Reveal>
      <div className="wrap">
        <div className="pc" ref={rail} onScroll={measure} role="region" aria-label="Projects, scroll sideways for more" tabIndex={0}>
          <ul className="pc__track">
            {items.map((p, i) => <ProjectCard key={p.projectId} p={p} tone={i % 2} />)}
          </ul>
        </div>
        {items.length > 1 && (
          <div className="pc__ctrl">
            <button type="button" className="pc__btn" onClick={() => go(-1)} disabled={!state.prev} aria-label="Previous projects"><FiChevronLeft aria-hidden="true" /></button>
            {many ? (
              <span className="pc__count" aria-live="polite">{first + 1}{last > first ? ` to ${last + 1}` : ''} of {items.length}</span>
            ) : (
              <div className="pc__dots">
                {items.map((p, i) => (
                  <button key={p.projectId} type="button" className={state.seen[i] ? 'is-on' : ''} onClick={() => goTo(i)}
                          aria-label={`Show project ${i + 1}: ${p.title}`} aria-current={state.seen[i] ? 'true' : undefined} />
                ))}
              </div>
            )}
            <button type="button" className="pc__btn" onClick={() => go(1)} disabled={!state.next} aria-label="Next projects"><FiChevronRight aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </section>
  );
}
