import { useEffect, useRef } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { lumos } from './Spellbook';

/** A shelf of tomes: each `item` (default `.tome`) writes itself in once as it scrolls into view, and glows under the pointer. Without JS or with reduced motion they just sit there. */
export function Tomes({ className, item = '.tome', children }: { className: string; item?: string; children: ComponentChildren }) {
  const shelf = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = shelf.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const tomes = [...el.querySelectorAll(item)];
    tomes.forEach((t) => t.classList.add('pre'));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.replace('pre', 'in');
      io.unobserve(e.target);
    }), { threshold: 0.2 });
    tomes.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  const glow = (e: PointerEvent) => {
    const t = (e.target as Element).closest<HTMLElement>('.tome');
    if (t) lumos(e, t);
  };

  return <div className={className} ref={shelf} onPointerMove={glow}>{children}</div>;
}
