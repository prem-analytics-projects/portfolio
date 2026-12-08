import Reveal from '../Reveal';
import { skillIcon } from '../skillIcons';

export default function Skills({ skills, categories }) {
  const groups = categories
    .map((c) => ({ id: c.skillCategoryId, name: c.categoryName, items: skills.filter((s) => s.skillCategoryId === c.skillCategoryId) }))
    .filter((g) => g.items.length);
  const loose = skills.filter((s) => !categories.some((c) => c.skillCategoryId === s.skillCategoryId));
  if (loose.length) groups.push({ id: 'other', name: groups.length ? 'Other' : 'Skills', items: loose });

  return (
    <section id="skills" aria-labelledby="skills-h">
      <Reveal className="wrap">
        <h2 id="skills-h">Skills</h2>
        <div className="grid">
          {groups.map((g) => (
            <div key={g.id} className="card">
              <h3>{g.name}</h3>
              <ul className="chips">
                {g.items.map((s, i) => (
                  <li key={s.skillId} className={`chip ${i % 2 ? 't2' : ''}`}
                      title={`Level ${s.proficiencyLevel} of 5${Number(s.yearsExperience) > 0 ? `, ${Number(s.yearsExperience)} years` : ''}`}>
                    {(() => { const Icon = skillIcon(s.skillName); return <Icon aria-hidden="true" />; })()}
                    {s.skillName}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
