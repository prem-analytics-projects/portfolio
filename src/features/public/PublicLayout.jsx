import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { getTheme, toggleTheme } from '../../utils/theme';
import SocialRail from './SocialRail';
import ChatWidget from './ChatWidget';
import { PortfolioProvider, usePortfolio } from './PortfolioContext';
import './public.css';

function Header() {
  const { profile, data, settings } = usePortfolio();
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(getTheme());
  const [active, setActive] = useState('');

  const links = useMemo(() => {
    const has = (k) => (data[k] || []).length > 0;
    return [
      has('about') ? ['about', 'About'] : null,
      has('experiences') ? ['experience', 'Experience'] : null,
      has('skills') ? ['skills', 'Skills'] : null,
      has('projects') ? ['projects', 'Projects'] : null,
      has('education') ? ['education', 'Education'] : null,
      has('languages') ? ['languages', 'Languages'] : null,
      profile ? ['contact', 'Contact'] : null,
    ].filter(Boolean);
  }, [data, profile]);

  // Highlight the section being read on the home page.
  useEffect(() => {
    if (pathname !== '/') { setActive(''); return undefined; }
    const els = links.map(([id]) => document.getElementById(id)).filter(Boolean);
    if (!els.length || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [links, pathname]);

  useEffect(() => { setOpen(false); }, [pathname, hash]);

  const name = profile?.fullName || 'Portfolio';
  const brand = settings['site.title'] || name;

  return (
    <header className="pub-head">
      <div className="wrap pub-head__row">
        <Link to="/" className="pub-brand" aria-label={`${brand}, home`}>
          <img className="pub-brand__logo" src="/prem-logo.png" alt="" width="40" height="32" />
          <span className="pub-brand__name">{brand}</span>
        </Link>

        <nav className={`pub-nav ${open ? 'is-open' : ''}`} id="pub-nav" aria-label="Main">
          {links.map(([id, label]) => (
            <Link key={id} to={`/#${id}`} className={`pub-nav__link ${active === id && pathname === '/' ? 'is-active' : ''}`}>{label}</Link>
          ))}
          <NavLink to="/blog" className={({ isActive }) => `pub-nav__link ${isActive ? 'is-active' : ''}`}>Blog</NavLink>
        </nav>

        <div className="pub-head__tools">
          <button type="button" className="pub-icon" onClick={() => setTheme(toggleTheme())}
                  aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            {theme === 'dark' ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
          </button>
          <button type="button" className="pub-icon pub-burger" aria-expanded={open} aria-controls="pub-nav"
                  aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
            {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { profile, settings } = usePortfolio();
  return (
    <footer className="pub-foot">
      <div className="wrap pub-foot__row">
        <p>© {new Date().getFullYear()} {profile?.fullName || 'Prem Singh Kuntia'}. All rights reserved.</p>
        {settings['footer.text'] && <p>{settings['footer.text']}</p>}
      </div>
    </footer>
  );
}

function Frame() {
  const { pathname, hash } = useLocation();
  const { profile, settings } = usePortfolio();

  useEffect(() => {
    document.title = profile ? `${settings['site.title'] || profile.fullName}${profile.professionalTitle ? `, ${profile.professionalTitle}` : ''}` : 'Portfolio';
  }, [profile, settings]);

  // Anchors like /#projects need a manual scroll because the router does not do it.
  useEffect(() => {
    const t = setTimeout(() => {
      if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
      else window.scrollTo(0, 0);
    }, 60);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  // Scroll progress bar and the pointer glow on cards (both from the v2 design).
  useEffect(() => {
    const bar = document.getElementById('prog');
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, h.scrollTop / max) : 0})`;
      });
    };
    const onMove = (e) => {
      const card = e.target.closest?.('.card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="pub">
      <div className="bg" aria-hidden="true"><i /><i /><i /></div>
      <div id="prog" aria-hidden="true" />
      <a className="skip-link" href="#content">Skip to content</a>
      <Header />
      <SocialRail />
      <main id="content" tabIndex={-1}><Outlet /></main>
      <Footer />
      <ChatWidget />
    </div>
  );
}

export default function PublicLayout() {
  return (
    <PortfolioProvider>
      <Frame />
    </PortfolioProvider>
  );
}
