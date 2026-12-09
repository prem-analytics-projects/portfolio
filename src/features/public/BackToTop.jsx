import { useEffect, useState } from 'react';
import { FiArrowUp } from 'react-icons/fi';

// Round up-arrow that appears after scrolling down and takes the visitor back to the top of the page.
export default function BackToTop({ hidden = false }) {
  const [scrolled, setScrolled] = useState(false);
  const show = scrolled && !hidden;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 400);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toTop = () => {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  };

  return (
    <button type="button" className={`totop ${show ? 'is-on' : ''} ${hidden ? 'is-off' : ''}`} onClick={toTop}
            aria-label="Back to top" tabIndex={show ? 0 : -1} aria-hidden={!show}>
      <FiArrowUp aria-hidden="true" />
    </button>
  );
}
