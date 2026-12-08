import { Link } from 'react-router-dom';
import './Button.css';

// A link that looks like a Button. Use `to` for in-app routes, `href` for mailto: or external links.
export default function ButtonLink({ variant = 'primary', size = 'md', fullWidth = false, to, href, children, ...rest }) {
  const cls = ['btn', `btn--${variant}`, `btn--${size}`, fullWidth && 'btn--full'].filter(Boolean).join(' ');
  return to ? (
    <Link to={to} className={cls} {...rest}>{children}</Link>
  ) : (
    <a href={href} className={cls} {...rest}>{children}</a>
  );
}
