import { FiAward } from 'react-icons/fi';
import Reveal from '../Reveal';
import { mediaSrc } from '../publicApi';
import { dateRange } from '../format';

export default function Education({ items }) {
  return (
    <section id="education" aria-labelledby="edu-h">
      <Reveal className="wrap">
        <h2 id="edu-h">Education</h2>
        <div className="stack">
          {items.map((e) => (
            <div key={e.educationId} className="card">
              <h3>{e.institutionName}</h3>
              <div className="mute">{[[e.degree, e.fieldOfStudy].filter(Boolean).join(', '), dateRange(e.startDate, e.endDate)].filter(Boolean).join('  ')}</div>
              {e.grade && <div className="mute">Grade: {e.grade}</div>}
              {e.description && <p className="mute edu-note">{e.description}</p>}
              {e.certificateUrl && <a className="read" href={mediaSrc(e.certificateUrl)} target="_blank" rel="noreferrer"><FiAward aria-hidden="true" /> View certificate</a>}
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
