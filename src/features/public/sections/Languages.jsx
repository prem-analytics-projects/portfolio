import Reveal from '../Reveal';

function Dots({ level }) {
  return (
    <span className="dots" role="img" aria-label={`Level ${level} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= level ? 'on' : ''} />)}
    </span>
  );
}

export default function Languages({ items }) {
  return (
    <section id="languages" aria-labelledby="lang-h">
      <Reveal className="wrap">
        <h2 id="lang-h">Languages</h2>
        <div className="grid">
          {items.map((l) => (
            <div key={l.languageId} className="card lang">
              <h3>{l.languageName}</h3>
              <div className="lang__row"><Dots level={l.proficiencyLevel} /><span className="mute">{l.proficiencyLabel}</span></div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
