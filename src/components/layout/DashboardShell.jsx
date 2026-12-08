import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { FiGrid, FiLogOut, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { getTheme, toggleTheme } from '../../utils/theme';
import Badge from '../common/Badge/Badge';
import './DashboardShell.css';

// nav: [{ to, label, icon, end?, badge?, group?, mobile? }]
// group: heading shown above the first item of each group. mobile: item stays in the phone tab bar; the rest go under "More".
export default function DashboardShell({ brand, roleLabel, userName, nav, onSignOut, children }) {
  const [theme, setTheme] = useState(getTheme());
  const dark = theme === 'dark';
  const [more, setMore] = useState(false);
  const bar = nav.some((n) => n.mobile) ? nav.filter((n) => n.mobile) : nav;
  const hasMore = bar.length < nav.length;

  const themeButton = (
    <button type="button" className="iconbtn" onClick={() => setTheme(toggleTheme())}
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
      {dark ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
    </button>
  );

  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to content</a>

      <aside className="shell__side">
        <div className="brand"><span className="brand__mark" aria-hidden="true" />{brand}</div>
        <nav className="nav" aria-label="Main">
          {nav.map((n, i) => (
            <div key={n.to} className="nav__item">
              {n.group && n.group !== nav[i - 1]?.group && <p className="nav__group">{n.group}</p>}
              <NavLink to={n.to} end={n.end} className="nav__link">
                <n.icon aria-hidden="true" />
                <span>{n.label}</span>
                {n.badge > 0 && <span className="nav__badge" aria-label={`${n.badge} waiting`}>{n.badge}</span>}
              </NavLink>
            </div>
          ))}
        </nav>
        <div className="side__foot">
          <div className="usercard">
            <strong>{userName}</strong>
            <Badge tone="ok">{roleLabel}</Badge>
          </div>
          <div className="side__actions">
            {themeButton}
            <button type="button" className="signout" onClick={onSignOut}><FiLogOut aria-hidden="true" /> Sign out</button>
          </div>
        </div>
      </aside>

      <div className="shell__main">
        <header className="shell__top">
          <div className="brand"><span className="brand__mark" aria-hidden="true" />{brand}</div>
          <div className="top__actions">
            {themeButton}
            <button type="button" className="iconbtn" onClick={onSignOut} aria-label="Sign out"><FiLogOut aria-hidden="true" /></button>
          </div>
        </header>
        <main id="main" className="shell__content" tabIndex={-1}>{children}</main>
        {more && (
          <div className="more" id="more-sheet" role="dialog" aria-label="All sections">
            <div className="more__head">
              <strong>All sections</strong>
              <button type="button" className="iconbtn" onClick={() => setMore(false)} aria-label="Close menu"><FiX aria-hidden="true" /></button>
            </div>
            <div className="more__grid">
              {nav.map((n, i) => (
                <div key={n.to} className="more__item">
                  {n.group && n.group !== nav[i - 1]?.group && <p className="nav__group">{n.group}</p>}
                  <NavLink to={n.to} end={n.end} className="nav__link" onClick={() => setMore(false)}>
                    <n.icon aria-hidden="true" />
                    <span>{n.label}</span>
                  </NavLink>
                </div>
              ))}
            </div>
          </div>
        )}
        <nav className="shell__tabs" aria-label="Main (mobile)">
          {bar.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="tab" onClick={() => setMore(false)}>
              <n.icon aria-hidden="true" />
              <span>{n.label}</span>
              {n.badge > 0 && <span className="nav__badge tab__badge" aria-label={`${n.badge} waiting`}>{n.badge}</span>}
            </NavLink>
          ))}
          {hasMore && (
            <button type="button" className="tab tab--btn" aria-expanded={more} aria-controls="more-sheet" onClick={() => setMore((v) => !v)}>
              <FiGrid aria-hidden="true" />
              <span>More</span>
            </button>
          )}
        </nav>
      </div>
    </div>
  );
}
