import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiPlus, FiX } from 'react-icons/fi';
import Reveal from '../Reveal';
import { skillIcon } from '../skillIcons';

const yearsOf = (s) => { const n = Number(s.yearsExperience); return Number.isFinite(n) && n > 0 ? n : 0; };
const fmtYears = (n) => `${n} ${n === 1 ? 'year' : 'years'}`;
const MIN_CARDS = 6; // enough cards to fill a wide screen before the loop repeats

function GroupCard({ g, tone, onOpen, clone }) {
  const Icon = skillIcon(g.items[0].skillName);
  const top = Math.max(...g.items.map(yearsOf));
  return (
    <li className="sk__item" aria-hidden={clone || undefined}>
      <button type="button" className={`card sk__card ${tone ? 'sk__card--2' : ''}`} tabIndex={clone ? -1 : 0} aria-haspopup="dialog"
              aria-label={`${g.name}: ${g.items.length} skills. Open details`} onClick={(e) => onOpen(g, e.currentTarget)}>
        <span className="sk__plus" aria-hidden="true"><FiPlus /></span>
        <span className="sk__top">
          <span className="sk__ico" aria-hidden="true"><Icon /></span>
          <h3>{g.name}</h3>
        </span>
        <span className="sk__meta">{g.items.length} {g.items.length === 1 ? 'skill' : 'skills'}{top > 0 ? `, up to ${fmtYears(top)}` : ''}</span>
        <span className="sk__mini" aria-hidden="true">
          {g.items.slice(0, 5).map((s) => { const I = skillIcon(s.skillName); return <I key={s.skillId} />; })}
        </span>
      </button>
    </li>
  );
}

function SkillDialog({ g, onClose }) {
  const titleId = useId();
  const closeRef = useRef(null);
  const items = [...g.items].sort((a, b) => yearsOf(b) - yearsOf(a) || String(a.skillName).localeCompare(String(b.skillName)));
  const top = yearsOf(items[0]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') { e.preventDefault(); closeRef.current?.focus(); } // the close button is the only control
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return createPortal(
    <div className="sd" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sd__box" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="sd__head">
          <div>
            <h3 id={titleId}>{g.name}</h3>
            <p className="sd__sum">{items.length} {items.length === 1 ? 'skill' : 'skills'}{top > 0 ? `, most experience: ${fmtYears(top)}` : ''}</p>
          </div>
          <button ref={closeRef} type="button" className="sd__x" onClick={onClose} aria-label="Close"><FiX aria-hidden="true" /></button>
        </div>
        <ul className="sd__list">
          {items.map((s) => {
            const Icon = skillIcon(s.skillName);
            const y = yearsOf(s);
            const lvl = Number(s.proficiencyLevel) || 0;
            return (
              <li key={s.skillId}>
                <span className="sd__name"><Icon aria-hidden="true" />{s.skillName}</span>
                {y > 0 && <span className="sd__yrs">{fmtYears(y)}</span>}
                {lvl > 0 && (
                  <span className="sd__lvl" role="img" aria-label={`Level ${lvl} of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= lvl ? 'on' : ''} />)}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>,
    document.querySelector('.pub') || document.body
  );
}

export default function Skills({ skills, categories }) {
  const [open, setOpen] = useState(null);
  const opener = useRef(null);

  const groups = categories
    .map((c) => ({ id: c.skillCategoryId, name: c.categoryName, items: skills.filter((s) => s.skillCategoryId === c.skillCategoryId) }))
    .filter((g) => g.items.length);
  const loose = skills.filter((s) => !categories.some((c) => c.skillCategoryId === s.skillCategoryId));
  if (loose.length) groups.push({ id: 'other', name: groups.length ? 'Other' : 'Skills', items: loose });
  if (!groups.length) return null;

  const reps = Math.max(1, Math.ceil(MIN_CARDS / groups.length));
  const base = Array.from({ length: reps }).flatMap((_, r) => groups.map((g) => ({ g, key: `${r}-${g.id}` })));
  const show = (g, el) => { opener.current = el; setOpen(g); };
  const close = () => { setOpen(null); opener.current?.focus?.(); };

  return (
    <section id="skills" aria-labelledby="skills-h">
      <Reveal className="wrap">
        <h2 id="skills-h">Skills</h2>
      </Reveal>
      <div className="wrap">
        <div className="sk">
          <ul className="sk__track" style={{ '--dur': `${Math.max(30, base.length * 7)}s` }}>
            {base.map(({ g, key }, i) => <GroupCard key={key} g={g} tone={i % 2} onOpen={show} />)}
            {base.map(({ g, key }, i) => <GroupCard key={`c-${key}`} g={g} tone={i % 2} onOpen={show} clone />)}
          </ul>
        </div>
      </div>
      {open && <SkillDialog g={open} onClose={close} />}
    </section>
  );
}
