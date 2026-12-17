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
  /** Called just before a turn starts, e.g. to scroll back to the top of the page. */
  onBeforeTurn?: (n: number) => void;
}

const STRIPS = 14;        // the sheet is cut into strips that bend against each other
const LEAD = 0.22;        // the free edge starts this much of the turn before the spine end
const DURATION = 1500;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const rnd = () => Math.random() * 2 - 1;

const el = (cls: string, ...kids: HTMLElement[]) => {
  const d = document.createElement('div');
  d.className = cls;
  d.append(...kids);
  return d;
};
const shade = () => { const i = document.createElement('i'); i.className = 'shade'; return i; };

/**
 * A page that bends like paper. A copy of the page is cut into strips; each strip hangs off the previous one, and the
 * free edge starts turning first, so the sheet peels off the screen with a curve and shows blank paper on its back.
 * `update(t)` draws the turn at t = 0 (flat, on top) to 1 (gone over the spine).
 */
function makeSheet(src: HTMLElement, W: number, H: number, originY: number, tilt: number) {
  const wrap = el('sheet');
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText = `width:${W}px;height:${H}px;perspective-origin:50% ${originY}px`;
  const cast = el('sheet-cast');
  wrap.append(cast);
  const w = W / STRIPS;
  const hinges: HTMLElement[] = [];
  let parent: HTMLElement = wrap;
  for (let i = 0; i < STRIPS; i++) {
    const copy = src.cloneNode(true) as HTMLElement;
    copy.querySelectorAll(':scope > i').forEach(e => e.remove());
    copy.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    ['id', 'inert', 'aria-hidden'].forEach(a => copy.removeAttribute(a));
    copy.className = 'spread on sheet-page';
    copy.style.cssText = `left:${-i * w}px;width:${W}px`;
    const hinge = el('hinge', el('face front', copy, shade()), el('face back', shade()));
    hinge.style.cssText = `width:${w}px;height:${H}px;left:${i ? w : 0}px`;
    parent.append(hinge);
    parent = hinge;
    hinges.push(hinge);
  }
  const update = (t: number) => {
    let prev = 0, x = 0, maxX = 0, lift = 0;
    for (let i = 0; i < STRIPS; i++) {
      const p = clamp01((t - (LEAD * (STRIPS - 1 - i)) / (STRIPS - 1)) / (1 - LEAD));
      const a = -180 * p * p * (3 - 2 * p);
      const rad = (a * Math.PI) / 180;
      const roll = i === 0 ? `rotateZ(${(tilt * Math.sin(Math.PI * t)).toFixed(2)}deg) ` : '';
      hinges[i].style.transform = `${roll}rotateY(${(a - prev).toFixed(2)}deg)`;
      // Matte shading: strips facing away from the light darken, and so does a sharper bend.
      hinges[i].style.setProperty('--s', Math.min(0.4, 0.22 * (1 - Math.abs(Math.cos(rad))) + 0.012 * Math.abs(a - prev)).toFixed(3));
      x += w * Math.cos(rad);
      maxX = Math.max(maxX, x);
      lift += Math.abs(Math.sin(rad));
      prev = a;
    }
    // The sheet's shadow on the page beneath, as wide as the sheet still reaches over it.
    cast.style.width = `${Math.max(0, maxX)}px`;
    cast.style.opacity = maxX > 1 ? String(Math.min(0.55, (0.9 * lift) / STRIPS)) : '0';
  };
  return { el: wrap, update };
}

/**
 * Pages that turn like a book's. Going forward the current page peels off its free edge and over the spine at the
 * left; going back it comes in from the left and lays down. Non-current leaves are inert and hidden from assistive tech.
 */
export function Book({ pages, noun, labels, current, onTurn, onBeforeTurn, className = '' }: BookProps) {
  const { reduceMotion } = useMotion();
  const [cur, setCur] = useState(current ?? 0);
  const busy = useRef(false);
  const leaves = useRef<(HTMLDivElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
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

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // Photos report their shape after loading, which changes the leaf's height.
  useEffect(() => {
    if (!window.ResizeObserver) return;
    const ro = new ResizeObserver(() => { if (!busy.current) fit(curRef.current); });
    leaves.current.forEach(l => l && ro.observe(l));
    return () => ro.disconnect();
  }, [pages.length]);

  const go = (n: number) => {
    const st = stage.current;
    if (busy.current || n < 0 || n >= pages.length || n === cur || !st) return;
    const from = leaves.current[cur];
    const to = leaves.current[n];
    if (!from || !to) return;
    onBeforeTurn?.(n);
    if (reduceMotion) { setCur(n); onTurn?.(n); return; }

    busy.current = true;
    onTurn?.(n);
    const fwd = n > cur;
    // The sheet is a copy of the page that moves: the old page going forward, the new page coming back.
    const rect = st.getBoundingClientRect();
    const src = fwd ? from : to;
    const H = Math.min(src.scrollHeight, Math.max(200, window.innerHeight - Math.max(rect.top, 0)));
    const sheet = makeSheet(src, st.clientWidth, H, window.innerHeight / 2 - rect.top, rnd() * 0.8);
    st.append(sheet.el);
    fit(n);
    if (fwd) show(n); // the new page is already waiting underneath
    sheet.update(fwd ? 0 : 1);

    const dur = DURATION * (1 + 0.08 * rnd());
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = clamp01((now - t0) / dur);
      sheet.update(fwd ? k : 1 - k);
      if (k < 1) { raf.current = requestAnimationFrame(tick); return; }
      sheet.el.remove();
      busy.current = false;
      setCur(n); show(n); fit(n);
    };
    raf.current = requestAnimationFrame(tick);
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
