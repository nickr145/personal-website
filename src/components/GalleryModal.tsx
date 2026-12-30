import { useEffect, useRef, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';

type Image = {
  id: string;
  src: string;
  alt: string;
  caption?: string;
};

interface Props {
  images: Image[];
  startIndex?: number;
  onClose: () => void;
}

export default function GalleryModal({ images, startIndex = 0, onClose }: Props) {
  const [index, setIndex] = useState(startIndex);
  const dialogRef = useRef<HTMLDivElement>(null);
  // create a portal container so the modal is mounted at document.body level
  const [portalEl] = useState(() => (typeof document !== 'undefined' ? document.createElement('div') : null));

  // We'll use a simple local state shim if React hooks are not available in the runtime wrapper.
  // But in your project, Preact hooks are available so above fallback won't be used.

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Tab') {
        // Keep Tab inside the dialog.
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button');
        if (!focusable?.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (!dialogRef.current?.contains(active)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
      }
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') setIndex((i:number) => Math.max(0, i - 1));
      if (e.key === 'ArrowRight') setIndex((i:number) => Math.min(images.length - 1, i + 1));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [images.length, onClose]);

  // prevent background from scrolling while modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  // append portal element to body so modal overlays entire viewport
  useEffect(() => {
    if (!portalEl) return;
    document.body.appendChild(portalEl);
    return () => {
      try { document.body.removeChild(portalEl); } catch (e) { /* ignore */ }
    };
  }, [portalEl]);

  // Move focus into the dialog on open and hand it back to the trigger on close.
  // Declared after the portal is attached so the buttons are in the document.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    return () => opener?.focus?.();
  }, [portalEl]);

  const img = images[index];
  if (!img) return null;

  const modalContent = (
    <div style={overlay} onClick={onClose}>
      <div ref={dialogRef} className="gm" role="dialog" aria-modal="true" aria-label={img.alt || 'Image viewer'} style={content} onClick={(e) => e.stopPropagation()}>
  <button aria-label="Close" onClick={(e) => { e.stopPropagation(); onClose(); }} style={closeBtn}>×</button>
        <div style={imageWrap}>
          <img key={img.id} className="gm-img" src={img.src} alt={img.alt} style={imgStyle} />
          <button aria-label="Previous" onClick={() => setIndex((i:number) => Math.max(0, i - 1))} style={navLeft}>{'‹'}</button>
          <button aria-label="Next" onClick={() => setIndex((i:number) => Math.min(images.length - 1, i + 1))} style={navRight}>{'›'}</button>
        </div>
        {img.caption && <p style={{ textAlign: 'center', marginTop: 8, color: 'var(--ink, #1a1a18)' }}>{img.caption}</p>}
      </div>
    </div>
  );

  if (portalEl) return createPortal(modalContent, portalEl);
  return modalContent; // fallback if document isn't available
}

const overlay: any = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.6)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 10000,
  padding: '24px',
  overflowY: 'auto'
};

const content: any = {
  background: 'var(--paper, #fff)',
  color: 'var(--ink, #1a1a18)',
  padding: 20,
  borderRadius: 2,
  border: '2px solid var(--gm-gold, #b8860b)',
  width: '90%',
  maxWidth: 1100,
  position: 'relative',
  boxShadow: '0 12px 40px rgba(0,0,0,0.35), 0 0 28px color-mix(in srgb, var(--gm-gold, #b8860b) 40%, transparent)'
};

const closeBtn: any = { position: 'absolute', right: 12, top: 12, fontSize: 22, border: '1px solid var(--ink-faint, rgba(0,0,0,0.2))', color: 'var(--ink, #1a1a18)', background: 'var(--paper, #fff)', minWidth: 44, minHeight: 44, padding: '6px 10px', borderRadius: 6, cursor: 'pointer', zIndex: 10050, pointerEvents: 'auto' };

const imageWrap: any = { position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' };

const imgStyle: any = { maxWidth: '100%', maxHeight: '80vh', display: 'block', margin: '0 auto', borderRadius: 6 };

const navBtnCommon: any = { position: 'absolute', top: '50%', transform: 'translateY(-50%)', border: '1px solid var(--ink-faint, rgba(0,0,0,0.2))', color: 'var(--ink, #1a1a18)', background: 'var(--paper, #fff)', minWidth: 44, minHeight: 44, padding: '8px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 22, zIndex: 10040 };

const navLeft: any = { ...navBtnCommon, left: 8 };
const navRight: any = { ...navBtnCommon, right: 8 };
