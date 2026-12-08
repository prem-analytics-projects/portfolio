import { FaEnvelope, FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { IoLogoTableau } from 'react-icons/io5';
import { FiGlobe, FiInstagram, FiTwitter, FiYoutube } from 'react-icons/fi';
import { usePortfolio } from './PortfolioContext';

const text = (t) => () => <span className="rail__txt" aria-hidden="true">{t}</span>;
const Naukri = text('N');

// Picks a brand look from the platform name or the link address, so it works with whatever you save in Admin > Links.
const BRANDS = [
  [/linkedin/i, FaLinkedinIn, '#0a66c2'],
  [/github/i, FaGithub, '#8b949e'],
  [/tableau/i, IoLogoTableau, '#5ea0ef'],
  [/naukri/i, Naukri, '#4a7bd8'],
  [/twitter|x\.com/i, FiTwitter, '#1d9bf0'],
  [/instagram/i, FiInstagram, '#e1306c'],
  [/youtube/i, FiYoutube, '#ff3b3b'],
];
const look = (l) => {
  const key = `${l.platformName || ''} ${l.linkUrl || ''}`;
  const hit = BRANDS.find(([re]) => re.test(key));
  return hit ? { Icon: hit[1], color: hit[2] } : { Icon: FiGlobe, color: 'var(--a1)' };
};

// Round contact icons fixed to the left edge on every screen size.
export default function SocialRail() {
  const { profile, data } = usePortfolio();
  if (!profile) return null;
  const items = (data.social || []).filter((l) => l.linkUrl).map((l) => ({ id: `s${l.socialLinkId}`, label: l.platformName, href: l.linkUrl, ...look(l) }));
  if (profile.email) items.push({ id: 'mail', label: 'Email me', href: `mailto:${profile.email}`, Icon: FaEnvelope, color: 'var(--a3)', same: true });
  if (!items.length) return null;

  return (
    <nav className="rail" aria-label="Profiles and email">
      {items.map(({ id, label, href, Icon, color, same }) => (
        <a key={id} className="rail__btn" href={href} style={{ '--c': color }} title={label} aria-label={label}
           {...(same ? {} : { target: '_blank', rel: 'noreferrer noopener' })}>
          <Icon aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}
