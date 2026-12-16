import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useMotion } from '../contexts/MotionContext';

interface BookProps {
  /** One entry per leaf; every leaf is stacked in the same cell and the stage is sized to the visible one. */
  pages: ComponentChildren[];
  /** Used in the "Projects page 2 of 4" label. */
  noun: string;
  /** Optional per-page names for the page label, e.g. "Projects, page 2 of 8". */
  labels?: string[];
  /** Controlled mode: the parent owns which leaf is showing and hears about turns. */
  current?: number;
  onTurn?: (n: number) => void;
  className?: string;
}

const LIFT: Keyframe[] = [
  { transform: 'rotateY(0deg)', opacity: 1, boxShadow: '0 0 0 rgba(0,0,0,0)', offset: 0 },
  { transform: 'rotateY(-60deg)', opacity: 1, boxShadow: '-30px 0 60px rgba(0,0,0,.35)', offset: 0.55 },
  { transform: 'rotateY(-95deg)', opacity: 0, boxShadow: '-10px 0 30px rgba(0,0,0,.2)', offset: 1 },
];
// Laying a page back down is the same motion reversed, with the midpoint moved to keep the easing feel.
const LAY: Keyframe[] = [...LIFT].reverse().map((f, i) => ({ ...f, offset: [0, 0.45, 1][i] }));

/**
 * Pages that turn. Going forward lifts the current leaf off its left edge; going back lays the
 * earlier leaf down on top. Non-current leaves are inert and hidden from assistive tech.
 */
export function Book({ pages, noun, labels, current, onTurn, className = '' }: BookProps) {
  const { reduceMotion } = useMotion();
  const [cur, setCur] = useState(current ?? 0);
  const busy = useRef(false);
  const leaves = useRef<(HTMLDivElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const curRef = useRef(0);
  curRef.current = cur;

  // The stage is as tall as the visible leaf (or the taller of the two mid-turn), not the tallest leaf.
  const fit = (...ns: number[]) => {
    const h = Math.max(...ns.map(k => leaves.current[k]?.scrollHeight ?? 0));
    if (stage.current && h) stage.current.style.height = `${h}px`;
  };

  // Classes and stacking are set by hand so a mid-turn re-render cannot undo the animation setup.
  const show = (n: number) => {
    leaves.current.forEach((leaf, k) => {
      if (!leaf) return;
      const on = k === n;
      leaf.classList.toggle('on', on);
      leaf.style.zIndex = on ? '2' : '0';
      leaf.toggleAttribute('inert', !on);
      leaf.setAttribute('aria-hidden', String(!on));
    });
  };
  useEffect(() => { show(cur); fit(cur); }, [cur, pages.length]);

  // Controlled mode: follow the parent, one turn at a time (after a turn ends, `cur` changes and this runs again).
  useEffect(() => { if (current !== undefined && current !== cur) go(current); }, [current, cur]);

  // Photos report their shape after loading, which changes the leaf's height.
  useEffect(() => {
    if (!window.ResizeObserver) return;
    const ro = new ResizeObserver(() => { if (!busy.current) fit(curRef.current); });
    leaves.current.forEach(l => l && ro.observe(l));
    return () => ro.disconnect();
  }, [pages.length]);

  const go = (n: number) => {
    if (busy.current || n < 0 || n >= pages.length || n === cur) return;
    const from = leaves.current[cur];
    const to = leaves.current[n];
    if (!from || !to) return;
    if (reduceMotion || !from.animate) { setCur(n); onTurn?.(n); return; }

    busy.current = true;
    onTurn?.(n);
    fit(cur, n);
    const fwd = n > cur;
    const moving = fwd ? from : to;
    const still = fwd ? to : from;
    still.classList.add('on'); still.style.zIndex = '1';
    moving.classList.add('on'); moving.style.zIndex = '3';
    const anim = moving.animate(fwd ? LIFT : LAY, { duration: 950, easing: 'cubic-bezier(.45,.05,.25,1)' });
    anim.onfinish = () => { anim.cancel(); busy.current = false; setCur(n); show(n); fit(n); };
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest('.book') !== e.currentTarget || t.closest('input,textarea,select')) return; // belongs to a nested book
    if (e.key === 'ArrowRight') go(cur + 1);
    else if (e.key === 'ArrowLeft') go(cur - 1);
  };

  return (
    <div className={`book ${className}`} onKeyDown={onKeyDown}>
      <div className="book-stage" ref={stage}>
        {pages.map((page, i) => (
          <div key={i} className="spread" ref={el => { leaves.current[i] = el; }}>
            {page}
          </div>
        ))}
      </div>
      <div className="book-nav">
        <button type="button" className="turn" disabled={cur === 0} onClick={() => go(cur - 1)}>
          &larr; Previous page
        </button>
        <span className="pageno" aria-live="polite">{labels ? `Page ${cur + 1} of ${pages.length}: ${labels[cur]}` : `${noun} page ${cur + 1} of ${pages.length}`}</span>
        <button type="button" className="turn" disabled={cur === pages.length - 1} onClick={() => go(cur + 1)}>
          Turn the page &rarr;
        </button>
      </div>
    </div>
  );
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
