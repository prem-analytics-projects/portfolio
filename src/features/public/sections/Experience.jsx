import Reveal from '../Reveal';
import { mediaSrc } from '../publicApi';
import { dateRange } from '../format';

export default function Experience({ items }) {
  return (
    <section id="experience" aria-labelledby="exp-h">
      <Reveal className="wrap">
        <h2 id="exp-h">Experience</h2>
        <div className="tl">
          {items.map((e) => {
            const lines = String(e.description || '').split('\n').map((l) => l.replace(/^\s*[-*•]\s*/, '').trim()).filter(Boolean);
            return (
              <div key={e.experienceId} className="job">
                <div className="when">{dateRange(e.startDate, e.endDate, e.current)}</div>
                <h3>{e.jobTitle}</h3>
                <div className="org">
                  {e.companyLogoUrl && <img src={mediaSrc(e.companyLogoUrl)} alt="" />}
                  {e.companyName && (e.companyWebsite ? <a href={e.companyWebsite} target="_blank" rel="noreferrer">{e.companyName}</a> : e.companyName)}
                  {[e.employmentType, e.companyLocation].filter(Boolean).length > 0 && <span className="org__more">{[e.employmentType, e.companyLocation].filter(Boolean).join(', ')}</span>}
                </div>
                {lines.length > 0 && <ul className="pts">{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>}
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
