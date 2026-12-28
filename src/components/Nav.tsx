import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { profile } from '../data/profile';
import { CloseIcon, MenuIcon, SearchIcon } from './Icons';

/**
 * Nav items are either routes (/projects) or sections of the home page (#about).
 * The site uses HashRouter for GitHub Pages, so sections are scrolled to in code
 * rather than with #anchors (which the router would treat as routes).
 */
export const NAV_ITEMS: { label: string; to?: string; section?: string }[] = [
  { label: 'About', section: 'about' },
  { label: 'Experience', section: 'experience' },
  { label: 'Projects', to: '/projects' },
  { label: 'Algorithms Lab', to: '/lab' },
  { label: 'Achievements', section: 'achievements' },
  { label: 'Resume', to: '/resume' },
  { label: 'Contact', section: 'contact' },
];

export function useGoTo() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (item: { to?: string; section?: string }) => {
    if (item.to) {
      navigate(item.to);
      window.scrollTo({ top: 0 });
    } else if (item.section) {
      if (pathname === '/') document.getElementById(item.section)?.scrollIntoView({ behavior: 'smooth' });
      else navigate('/', { state: { scrollTo: item.section } });
    }
  };
}

export default function Nav({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [progress, setProgress] = useState(0);
  const { pathname } = useLocation();
  const goTo = useGoTo();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy for the home page sections.
  useEffect(() => {
    if (pathname !== '/') {
      setActiveSection('');
      return;
    }
    const ids = NAV_ITEMS.filter((n) => n.section).map((n) => n.section!);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    const t = window.setTimeout(() => ids.forEach((id) => document.getElementById(id) && io.observe(document.getElementById(id)!)), 100);
    return () => {
      window.clearTimeout(t);
      io.disconnect();
    };
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (n: (typeof NAV_ITEMS)[number]) => (n.to ? pathname.startsWith(n.to) : pathname === '/' && activeSection === n.section);

  const renderLinks = () =>
    NAV_ITEMS.map((n) => (
      <li key={n.label}>
        <a
          href={n.to ? `#${n.to}` : `#/`}
          className={isActive(n) ? 'active' : ''}
          onClick={(e) => {
            e.preventDefault();
            setOpen(false);
            goTo(n);
          }}
        >
          {n.label}
        </a>
      </li>
    ));

  return (
    <>
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} />
      <header className={`nav ${scrolled || open ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <Link to="/" className="brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <span className="brand-mark">VK</span>
            <span>{profile.name}</span>
          </Link>

          <ul className="nav-links">{renderLinks()}</ul>

          <div className="nav-actions">
            <button className="kbd-hint" onClick={onOpenPalette} aria-label="Open command menu">
              <SearchIcon size={15} /> Search <kbd>⌘K</kbd>
            </button>
            <button className="icon-btn menu-btn" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open}>
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>
      <nav className={`mobile-menu ${open ? 'open' : ''}`} aria-hidden={!open}>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>{renderLinks()}</ul>
        <button className="btn" style={{ marginTop: 18, width: '100%' }} onClick={() => (setOpen(false), onOpenPalette())}>
          <SearchIcon size={16} /> Search the site
        </button>
      </nav>
    </>
  );
}
