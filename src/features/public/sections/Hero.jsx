import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiGithub, FiGlobe, FiInstagram, FiLink, FiLinkedin, FiMail, FiTwitter, FiYoutube } from 'react-icons/fi';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { mediaSrc } from '../publicApi';

const ICONS = { github: FiGithub, linkedin: FiLinkedin, twitter: FiTwitter, x: FiTwitter, youtube: FiYoutube, instagram: FiInstagram, mail: FiMail, email: FiMail, website: FiGlobe, web: FiGlobe };
export const socialIcon = (l) => ICONS[String(l.iconName || l.platformName || '').toLowerCase()] || FiLink;

// Types the words one letter at a time, deletes them, then moves to the next (same timing as the v2 design).
function useTypewriter(words, active = true) {
  const [text, setText] = useState('');
  const key = words.join('|');
  useEffect(() => {
    if (!words.length) { setText(''); return undefined; }
    if (!active) return undefined; // paused once the hero is scrolled out of view
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setText(words[0]); return undefined; }
    let i = 0; let c = 0; let del = false; let hold = 0;
    const h = setInterval(() => {
      if (hold > 0) { hold -= 1; return; }
      const w = words[i];
      if (!del) {
        c += 1;
        if (c >= w.length) {
          c = w.length;
          if (words.length === 1) clearInterval(h); else { del = true; hold = 14; }
        }
      } else {
        c -= 1;
        if (c <= 0) { c = 0; del = false; i = (i + 1) % words.length; }
      }
      setText(w.slice(0, c));
    }, 70);
    return () => clearInterval(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, active]);
  return text;
}

// Decorative analytics panel: bars that rise and settle, a trend line that draws itself, and a ring that fills.
const BARS = [46, 72, 58, 96, 80, 122, 104, 146];
const TREND = 'M52 214 C 90 196, 112 206, 140 176 S 196 160, 226 132 S 290 116, 318 84 S 360 66, 380 52';
function Panel() {
  return (
    <div className="viz" aria-hidden="true">
      <svg viewBox="0 0 420 330" focusable="false">
        <defs>
          <linearGradient id="vz-bar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--a1)" /><stop offset="1" stopColor="var(--a2)" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => <line key={i} x1="36" x2="396" y1={70 + i * 52} y2={70 + i * 52} className="vz__grid" />)}
        {BARS.map((h, i) => (
          <rect key={i} className="vz__bar" x={46 + i * 44} y={270 - h} width="26" height={h} rx="7" fill="url(#vz-bar)" style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
        <path className="vz__line" d={TREND} />
        <circle r="6" className="vz__dot">
          <animateMotion dur="6s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.7;1" calcMode="linear" path={TREND} />
        </circle>
        <g transform="translate(72 30)">
          <circle r="22" className="vz__ring-bg" />
          <circle r="22" className="vz__ring" transform="rotate(-90)" />
        </g>
      </svg>
      <ul className="viz__tools">
        {['SQL', 'Python', 'Tableau', 'Power BI', 'Snowflake', 'dbt'].map((t, i) => <li key={t} className={`chip ${i % 2 ? 't2' : ''}`}>{t}</li>)}
      </ul>
    </div>
  );
}

// The hero animation lives in /public. If the file is missing or broken the analytics panel above is shown instead.
const HERO_ANIMATION = '/Group%20Working.json';
function HeroArt() {
  const [ok, setOk] = useState(null);
  // Phones skip the animation completely (and its 370 KB download); the CSS hides the panel there too.
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 599px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 599px)');
    const on = () => setPhone(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    if (phone) return undefined;
    let alive = true;
    fetch(HERO_ANIMATION).then((r) => (r.ok ? r.json() : Promise.reject())).then(() => alive && setOk(true)).catch(() => alive && setOk(false));
    return () => { alive = false; };
  }, [phone]);
  if (phone) return null;
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ok === null) return <div className="hero-art" aria-hidden="true" />;
  if (!ok) return <Panel />;
  return (
    <div className="hero-art" aria-hidden="true">
      <DotLottieReact src={HERO_ANIMATION} loop={!still} autoplay={!still} />
    </div>
  );
}

export default function Hero({ profile, groups = [] }) {
  // The headline is split at the | marks so each part types on one line (the full title stays in the aria-label).
  const words = useMemo(() => {
    const parts = String(profile.professionalTitle || '').split('|').map((x) => x.trim()).filter(Boolean);
    return [...new Set([...parts, ...groups.slice(0, 3)])];
  }, [profile.professionalTitle, groups]);
  const roleRef = useRef(null);
  const [onScreen, setOnScreen] = useState(true);
  // Typing stops as soon as the hero scrolls out of view, so it can never shift content further down the page.
  useEffect(() => {
    const el = roleRef.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const typed = useTypewriter(words, onScreen);
  const longest = useMemo(() => words.reduce((a, b) => (b.length > a.length ? b : a), ''), [words]);
  return (
    <section className="hero wrap" aria-labelledby="hero-name">
      <div>
        {profile.location && <div className="chip0"><b />{profile.location}</div>}
        <h1 id="hero-name">{profile.fullName}</h1>
        <p ref={roleRef} className="role" aria-label={profile.professionalTitle || undefined}><span className="role__ghost" aria-hidden="true">{longest}</span><span className="role__typed" aria-hidden="true">{typed}</span></p>
        {profile.shortDescription && <p className="lead">{profile.shortDescription}</p>}
        <div className="hero__btns">
          <Link className="pub-btn pub-btn--solid" to="/#contact">Get in touch</Link>
          <Link className="pub-btn" to="/blog">Read my blog</Link>
          {profile.resumeUrl && <a className="pub-btn" href={mediaSrc(profile.resumeUrl)} target="_blank" rel="noreferrer">Resume</a>}
        </div>
      </div>
      <HeroArt />
    </section>
  );
}
