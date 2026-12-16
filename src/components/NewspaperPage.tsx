import { useState, useEffect, useRef } from 'preact/compat';
import { FrontPage } from './FrontPage';
import { Projects } from './projects';
import { Experiences } from './Experiences';
import { Skills } from './Skills';
import { Education } from './Education';
import { Footer } from './Footer';
import { galleryImages } from '../data/gallery';
import { sketchImages } from '../data/sketchbook';
import GalleryModal from './GalleryModal';
import { Book, chunk } from './Book';
import { SectionHead } from './SectionHead';
import { WritingsSection } from './WritingsSection';

const allPhotos = [...galleryImages].sort((a, b) => b.rating - a.rating);

type Photo = { id: string; src: string; alt: string; caption?: string };

/** Every photo, turned a page at a time; the lightbox spans the whole set. */

/**
 * Every photo, turned a page at a time; the lightbox spans the whole set.
 * Each row is justified: widths follow the images' own shapes so a row has one height and nothing is cropped.
 */
function PhotoBook({ images, perPage, noun }: { images: Photo[]; perPage: number; noun: string }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  return (
    <>
      <Book
        noun={noun}
        pages={chunk(images, perPage).map((group, pi) => (
          <div className="photo-grid">
            {chunk(group, perPage).map((row, ri) => (
              <div key={ri} className="photo-row">
                {row.map((img, i) => (
                  <button
                    key={img.id}
                    className="ph"
                    type="button"
                    onClick={() => setLightboxIndex(pi * perPage + ri * perPage + i)}
                    aria-label={`Open ${img.alt}`}
                  >
                    <span className="box">
                      <img
                        src={img.src}
                        alt={img.alt}
                        loading="lazy"
                        onLoad={(e) => {
                          const el = e.currentTarget;
                          el.closest<HTMLElement>('.ph')?.style.setProperty('--ar', String(el.naturalWidth / el.naturalHeight));
                        }}
                      />
                    </span>
                    <span className="cap">{img.caption || img.alt}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        ))}
      />
      {lightboxIndex !== null && (
        <GalleryModal images={images} startIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}
    </>
  );
}

function GallerySection() {
  return <PhotoBook images={allPhotos} perPage={4} noun="Gallery" />;
}

function SketchbookSection() {
  return (
    <PhotoBook
      images={sketchImages.map((img, i) => ({ ...img, alt: `Sketch ${i + 1}`, caption: img.caption || `Sketch ${i + 1}` }))}
      perPage={3}
      noun="Sketchbook"
    />
  );
}

const SECTIONS = [
  { id: 'profile', label: 'Front page' },
  { id: 'projects', label: 'Projects' },
  { id: 'writings', label: 'Writings' },
  { id: 'experiences', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'sketchbook', label: 'Sketchbook' },
];
const sectionFromHash = () => SECTIONS.findIndex(x => x.id === window.location.hash.slice(1));

interface NewspaperPageProps {
  onViewAllProjects: () => void;
  onViewAllPhotos: () => void;
  onViewAllSketches: () => void;
  onViewAllWritings: () => void;
  onOpenWriting: (slug: string) => void;
  onInkTrigger: () => void;
}

export function NewspaperPage({ onViewAllProjects, onViewAllPhotos, onViewAllSketches, onViewAllWritings, onOpenWriting, onInkTrigger }: NewspaperPageProps) {
  // Each section is a leaf of one big book; the URL hash says which leaf is showing.
  const [section, setSection] = useState(() => Math.max(0, sectionFromHash()));
  useEffect(() => {
    const sync = () => { const i = sectionFromHash(); if (i >= 0) setSection(i); }; // #contact leaves the page alone
    window.addEventListener('sectionchange', sync);
    return () => window.removeEventListener('sectionchange', sync);
  }, []);
  const turnTo = (n: number) => {
    if (n === section) return;
    setSection(n);
    window.history.pushState({}, '', `/#${SECTIONS[n].id}`);
  };
  // A new page starts at its top, just under the masthead (not on first load, which may target Contact).
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo({ top: section === 0 ? 0 : (document.getElementById('sections')?.offsetTop ?? 0) - 56 });
  }, [section]);

  const viewAll = (label: string, onClick: () => void) => (
    <button className="view-all-btn" onClick={onClick}>{label} ↗</button>
  );

  const pages = [
    <section id="profile" className="np-section np-section--front"><FrontPage /></section>,
    <section id="projects" className="np-section" aria-label="Projects">
      <SectionHead title="Projects" tagline="Latest work, a page at a time" action={viewAll('Filter by tag', onViewAllProjects)} />
      <Projects />
    </section>,
    <section id="writings" className="np-section" aria-label="Writings">
      <SectionHead title="Writings" tagline="Research &amp; ideas" action={viewAll('All writings', onViewAllWritings)} />
      <WritingsSection onOpenWriting={onOpenWriting} />
    </section>,
    <section id="experiences" className="np-section" aria-label="Experience">
      <SectionHead title="Experience" tagline="Career, in brief" />
      <Experiences />
    </section>,
    <section id="skills" className="np-section" aria-label="Skills">
      <SectionHead title="Skills" tagline="Technical skills &amp; tools" />
      <Skills />
    </section>,
    <section id="education" className="np-section" aria-label="Education">
      <SectionHead title="Education" tagline="Academic background" />
      <Education />
    </section>,
    <section id="gallery" className="np-section" aria-label="Gallery">
      <SectionHead title="Gallery" tagline="Photographs. Select one to enlarge." action={viewAll('Archive', onViewAllPhotos)} />
      <GallerySection />
    </section>,
    <section id="sketchbook" className="np-section" aria-label="Sketchbook">
      <SectionHead title="Sketchbook" tagline="Pencil and paper, away from the screen" action={viewAll('Archive', onViewAllSketches)} />
      <SketchbookSection />
    </section>,
  ];

  return (
    <div className="newspaper-page">
      <div id="sections">
        <Book
          className="book--sections"
          noun="Section"
          pages={pages}
          labels={SECTIONS.map(x => x.label)}
          current={section}
          onTurn={turnTo}
        />
      </div>
      <Footer onInkTrigger={onInkTrigger} />
    </div>
  );
}
