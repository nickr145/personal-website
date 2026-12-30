import { useState, useEffect, useRef } from 'preact/hooks';
import { Masthead } from './components/Masthead';
import { NewspaperPage } from './components/NewspaperPage';
import { ProjectsCollection } from './components/ProjectsCollection';
import { GalleryCollection } from './components/GalleryCollection';
import { SketchbookCollection } from './components/SketchbookCollection';
import { WritingsCollection } from './components/WritingsCollection';
import { WritingPost } from './components/WritingPost';
import { LoadingScreen } from './components/LoadingScreen';
import { CatEgg } from './components/CatEgg';
import { NotFound } from './components/NotFound';
import { writings } from './data/writings';

type Page = 'home' | 'projects' | 'photography' | 'sketchbook' | 'writings' | 'writing' | 'notfound';

function normalizePath(path: string): string {
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

function pathToPage(rawPath: string): Page {
  const path = normalizePath(rawPath);
  if (path === '/projects')    return 'projects';
  if (path === '/photography') return 'photography';
  if (path === '/sketchbook')  return 'sketchbook';
  if (path === '/writings')    return 'writings';
  if (path.startsWith('/writings/')) return writings.some(w => w.slug === path.slice('/writings/'.length)) ? 'writing' : 'notfound';
  return path === '/' ? 'home' : 'notfound';
}

function pathToSlug(rawPath: string): string | null {
  const path = normalizePath(rawPath);
  if (path.startsWith('/writings/')) return path.slice('/writings/'.length) || null;
  return null;
}

const KONAMI = [
  'ArrowUp','ArrowUp','ArrowDown','ArrowDown',
  'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight',
  'b','a',
];

// Updates the bar's width directly so scrolling never re-renders the whole app.
function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      const scrolled = document.documentElement.scrollTop || document.body.scrollTop;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      if (ref.current) ref.current.style.width = `${height > 0 ? (scrolled / height) * 100 : 0}%`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div ref={ref} className="reading-progress" aria-hidden="true" />;
}

export function App() {
  const [currentPage, setCurrentPage] = useState<Page>(
    () => pathToPage(window.location.pathname)
  );
  // The intro plays once per browser session, and never when linking straight to a section.
  const [loading, setLoading] = useState(
    () => currentPage === 'home' && window.location.hash === '' && !sessionStorage.getItem('intro-seen')
  );
  const [currentSlug, setCurrentSlug] = useState<string | null>(
    () => pathToSlug(window.location.pathname)
  );
  const [eggActive, setEggActive] = useState(false);

  // Konami code → cat easter egg (a second time sends him away). Works on every page; the clue lives on the Contact page.
  // Capture phase, and mid-sequence keys are swallowed so the book's arrow-key page turning cannot fire on ← →.
  useEffect(() => {
    let idx = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === KONAMI[idx]) {
        idx++;
        if (idx === KONAMI.length) { setEggActive(a => !a); idx = 0; }
        else if (idx > 1) e.stopPropagation();
      } else {
        idx = e.key === KONAMI[0] ? 1 : 0;
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  useEffect(() => {
    if (loading) return;
    const section = window.location.hash.slice(1);
    if (section) {
      setTimeout(() => showSection(section), 100);
    }
  }, [loading]);

  const showSection = (id: string) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  };

  useEffect(() => {
    const name = 'Nicholas Rebello';
    const titles: Record<Page, string> = {
      home: `${name} | Software Engineer`,
      projects: `Projects | ${name}`,
      photography: `Photography | ${name}`,
      sketchbook: `Sketchbook | ${name}`,
      writings: `Writings | ${name}`,
      writing: `${writings.find(w => w.slug === currentSlug)?.title ?? 'Writing'} | ${name}`,
      notfound: `Page not found | ${name}`,
    };
    document.title = titles[currentPage];
  }, [currentPage, currentSlug]);

  const navigate = (page: Page, slug?: string) => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    let url = '/';
    if (page === 'projects')    url = '/projects';
    if (page === 'photography') url = '/photography';
    if (page === 'sketchbook')  url = '/sketchbook';
    if (page === 'writings')    url = '/writings';
    if (page === 'writing' && slug) url = `/writings/${slug}`;
    window.history.pushState({}, '', url);
    setCurrentPage(page);
    setCurrentSlug(slug ?? null);
    requestAnimationFrame(() => { document.documentElement.style.scrollBehavior = ''; });
  };

  const scrollToSection = (sectionId: string) => {
    window.history.pushState({}, '', `/#${sectionId}`);
    setTimeout(() => showSection(sectionId), 50);
  };

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      setCurrentPage(pathToPage(path));
      setCurrentSlug(pathToSlug(path));
      setTimeout(() => showSection(window.location.hash.slice(1)), 100);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (loading) return <LoadingScreen onDone={() => { sessionStorage.setItem('intro-seen', '1'); setLoading(false); }} />;

  const egg = eggActive && (
    <CatEgg onDone={() => setEggActive(false)} />
  );

  const masthead = (
    <Masthead
      currentPage={currentPage}
      onNavigate={navigate}
      onSectionFlip={scrollToSection}
    />
  );

  if (currentPage === 'notfound')    return <>{masthead}<NotFound onHome={() => navigate('home')} />{egg}</>;
  if (currentPage === 'projects')    return <>{masthead}<ProjectsCollection onBack={() => { navigate('home'); setTimeout(() => scrollToSection('projects'), 150); }} />{egg}</>;
  if (currentPage === 'photography') return <>{masthead}<GalleryCollection onBack={() => { navigate('home'); setTimeout(() => scrollToSection('gallery'), 150); }} />{egg}</>;
  if (currentPage === 'sketchbook')  return <>{masthead}<SketchbookCollection onBack={() => { navigate('home'); setTimeout(() => scrollToSection('sketchbook'), 150); }} />{egg}</>;
  if (currentPage === 'writings')    return <>{masthead}<WritingsCollection onOpenWriting={slug => navigate('writing', slug)} onBack={() => { navigate('home'); setTimeout(() => scrollToSection('writings'), 150); }} />{egg}</>;
  if (currentPage === 'writing' && currentSlug) {
    return (
      <>
        {masthead}
        <WritingPost
          slug={currentSlug}
          onBack={() => navigate('writings')}
        />
        {egg}
      </>
    );
  }

  return (
    <>
      <ReadingProgress />
      {masthead}
      <main id="main" tabIndex={-1}>
        <NewspaperPage
          onViewAllProjects={() => navigate('projects')}
          onViewAllPhotos={() => navigate('photography')}
          onViewAllWritings={() => navigate('writings')}
          onOpenWriting={slug => navigate('writing', slug)}
          onEggTrigger={() => setEggActive(true)}
        />
      </main>
      {egg}
    </>
  );
}
