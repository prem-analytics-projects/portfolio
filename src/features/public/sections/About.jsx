import Reveal from '../Reveal';

export default function About({ about }) {
  return (
    <section id="about" aria-labelledby="about-h">
      <Reveal className="wrap">
        <h2 id="about-h">About</h2>
        <div className="about-text">
          {about.map((a) => (
            <div key={a.aboutId}>
              {about.length > 1 && <h3 className="about-h3">{a.title}</h3>}
              <p className="about">{a.description}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
