import { Candles } from './Candles';
import { useState, Fragment } from 'preact/compat';
import { FrontPage } from './FrontPage';
import { Projects } from './projects';
import { Experiences } from './Experiences';
import { Skills } from './Skills';
import { Education } from './Education';
import { Footer } from './Footer';
import { galleryImages } from '../data/gallery';
import { sketchImages } from '../data/sketchbook';
import GalleryModal from './GalleryModal';
import { SectionHead } from './SectionHead';
import { WritingsSection } from './WritingsSection';
import { Tomes } from './Tomes';

// The home page shows the five-star photos; the Archive page has all of them.
const topPicks = galleryImages.filter((img) => img.rating === 5);

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

type Photo = { id: string; src: string; alt: string; caption?: string; width?: number; height?: number };

/**
 * Every photo in justified rows: widths follow the images' own shapes so a row has one height and nothing is
 * cropped. The lightbox spans the whole set.
 */
function PhotoGrid({ images, perRow, variant }: { images: Photo[]; perRow: number; variant: 'photo' | 'sketch' }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  return (
    <>
      <Tomes className={`photo-grid photo-grid--${variant}`} item=".ph">
        {chunk(images, perRow).map((row, ri) => (
          <div key={ri} className="photo-row">
            {row.map((img, i) => (
              <button
                key={img.id}
                className="ph"
                style={img.width && img.height ? { '--ar': img.width / img.height } : undefined}
                type="button"
                onClick={() => setLightboxIndex(ri * perRow + i)}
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
      </Tomes>
      {lightboxIndex !== null && (
        <GalleryModal images={images} startIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}
    </>
  );
}

function GallerySection() {
  return <PhotoGrid images={topPicks} perRow={4} variant="photo" />;
}

function SketchbookSection() {
  return (
    <PhotoGrid
      images={sketchImages.map((img, i) => ({ ...img, alt: `Sketch ${i + 1}`, caption: img.caption || `Sketch ${i + 1}` }))}
      perRow={3}
      variant="sketch"
    />
  );
}

interface NewspaperPageProps {
  onViewAllProjects: () => void;
  onViewAllPhotos: () => void;
  onViewAllWritings: () => void;
  onOpenWriting: (slug: string) => void;
  onEggTrigger: () => void;
}

export function NewspaperPage({ onViewAllProjects, onViewAllPhotos, onViewAllWritings, onOpenWriting, onEggTrigger }: NewspaperPageProps) {
  const viewAll = (label: string, onClick: () => void) => (
    <button className="view-all-btn" onClick={onClick}>{label} ↗</button>
  );

  const pages = [
    <section id="profile" className="np-section np-section--front"><FrontPage /></section>,
    <section id="projects" className="np-section" aria-label="Projects">
      <SectionHead title="Projects" tagline="Latest work" action={viewAll('Filter by tag', onViewAllProjects)} />
      <Projects />
    </section>,
    <section id="experiences" className="np-section" aria-label="Experience">
      <SectionHead title="Experience" tagline="Career, skills and schooling" />
      <Experiences />
      <SectionHead title="Skills" tagline="Spells, charms &amp; tools" />
      <Skills />
      <SectionHead title="Education" tagline="The course register" />
      <Education />
      <Candles />
    </section>,
    <section id="writings" className="np-section" aria-label="Writings">
      <SectionHead title="Writings" tagline="Research &amp; ideas" action={viewAll('All writings', onViewAllWritings)} />
      <WritingsSection onOpenWriting={onOpenWriting} />
    </section>,
    <section id="gallery" className="np-section" aria-label="Gallery">
      <SectionHead title="Gallery" tagline="Photographs that wake up. Select one to enlarge." action={viewAll(`All ${galleryImages.length} photos`, onViewAllPhotos)} />
      <GallerySection />
    </section>,
    <section id="sketchbook" className="np-section" aria-label="Sketchbook">
      <SectionHead title="Sketchbook" tagline="Pencil and paper, away from the screen" />
      <SketchbookSection />
    </section>,
    <Footer onEggTrigger={onEggTrigger} />,
  ];

  return (
    <div className="newspaper-page">
      <div id="sections">
        {pages.map((page, i) => <Fragment key={i}>{page}</Fragment>)}
      </div>
    </div>
  );
}
