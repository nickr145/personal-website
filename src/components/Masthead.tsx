import { useState } from 'preact/hooks';
import { ThemeDropdown } from './ThemeDropdown';

type Page = 'home' | 'projects' | 'photography' | 'sketchbook' | 'writings' | 'writing';

interface MastheadProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onSectionFlip?: (sectionId: string) => void;
}

const NAV_SECTIONS = [
  { id: 'projects',    label: 'Projects'   },
  { id: 'writings',    label: 'Writings'   },
  { id: 'experiences', label: 'Experience' },
  { id: 'skills',      label: 'Skills'     },
  { id: 'education',   label: 'Education'  },
  { id: 'gallery',     label: 'Gallery'    },
  { id: 'sketchbook',  label: 'Sketchbook' },
  { id: 'contact',     label: 'Contact'    },
];

/** Plain left-clicks navigate in-app; modified clicks (new tab, copy link) use the real href. */
const isPlainClick = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

export function Masthead({ currentPage, onNavigate, onSectionFlip }: MastheadProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSectionClick = (e: MouseEvent, id: string) => {
    if (!isPlainClick(e)) return;
    e.preventDefault();
    setMenuOpen(false);
    if (currentPage !== 'home') {
      onNavigate('home');
      setTimeout(() => onSectionFlip?.(id), 150);
    } else {
      onSectionFlip?.(id);
    }
  };

  return (
    <header className="newspaper-masthead">
      <a className="skip-link" href="#main">Skip to content</a>
      <a
        className="masthead-brand"
        href="/"
        aria-label="Nicholas Rebello, home"
        onClick={(e) => { if (!isPlainClick(e)) return; e.preventDefault(); onNavigate('home'); setMenuOpen(false); }}
      >
        NJR
      </a>

      <nav className="masthead-nav" aria-label="Sections">
        {NAV_SECTIONS.map(({ id, label }) => (
          <a key={id} href={`/#${id}`} onClick={(e) => handleSectionClick(e, id)}>
            {label}
          </a>
        ))}
      </nav>

      <div className="masthead-right">
        <ThemeDropdown />
        <button
          className="masthead-hamburger"
          onClick={() => setMenuOpen(o => !o)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <nav className="mobile-nav-drawer" aria-label="Mobile navigation">
          {NAV_SECTIONS.map(({ id, label }) => (
            <a key={id} href={`/#${id}`} className="mobile-nav-item" onClick={(e) => handleSectionClick(e, id)}>
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
