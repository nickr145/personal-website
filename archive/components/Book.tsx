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

const DURATION = 1400;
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
 * A page that curls like paper. A copy of the page is cut into narrow strips that hang off each other. The page peels
 * off from its free edge: a fold line sweeps left across it, the part past the fold wraps round a roll of fixed radius
 * and lies back on itself, showing blank paper. `update(t)` draws the turn at t = 0 (flat, on top) to 1 (rolled away).
 */
function makeSheet(src: HTMLElement, stageW: number, H: number, originY: number) {
  // The sheet only covers the printed column, so the strips are narrow where it matters.
  const box = src.getBoundingClientRect();
  let lo = stageW, hi = 0;
  src.querySelectorAll('img,p,h1,h2,h3,li,figure').forEach((n, k) => {
    if (k > 400) return;
    const b = n.getBoundingClientRect();
    if (b.width) { lo = Math.min(lo, b.left - box.left); hi = Math.max(hi, b.right - box.left); }
  });
  if (lo >= hi) { lo = 0; hi = stageW; }
  const x0 = Math.max(0, lo - 28);
  const W = Math.min(stageW, hi + 28) - x0;
  const r = Math.min(120, Math.max(40, W * 0.1)); // roll radius: stiffer paper is a bigger roll
  const strips = Math.min(40, Math.max(24, Math.round((W * 8) / r)));
  const w = W / strips;
  const foldAt = (e: number) => W - e * (W + r); // where the page starts to curl; ends at -r so the roll is just off the left edge
  const wrap = el('sheet');
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText = `left:${x0}px;width:${W}px;height:${H}px;perspective-origin:${stageW / 2 - x0}px ${originY}px`;
  const cast = el('sheet-cast');
  wrap.append(cast);
  const hinges: HTMLElement[] = [];
  let parent: HTMLElement = wrap;
  for (let i = 0; i < strips; i++) {
    const copy = src.cloneNode(true) as HTMLElement;
    copy.querySelectorAll(':scope > i').forEach(e => e.remove());
    copy.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    ['id', 'inert', 'aria-hidden'].forEach(a => copy.removeAttribute(a));
    copy.className = 'spread on sheet-page';
    copy.style.cssText = `left:${-x0 - i * w}px;width:${stageW}px`;
    const hinge = el('hinge', el('face front', copy, shade()), el('face back', shade()));
    hinge.style.cssText = `width:${w}px;height:${H}px;left:${i ? w : 0}px`;
    parent.append(hinge);
    parent = hinge;
    hinges.push(hinge);
  }
  const tone = (rad: number) => {
    const d = 0.3 + 0.7 * Math.abs(Math.cos(rad - 0.644)) - 0.86;
    return d > 0 ? `rgba(255,255,255,${(d * 1.2).toFixed(3)})` : `rgba(0,0,0,${(-d * 0.5).toFixed(3)})`;
  };
  const draw = (fold: number) => {
    let prev = 0, prevRad = 0, x = 0, maxX = 0;
    for (let i = 0; i < strips; i++) {
      const rad = Math.min(Math.PI, Math.max(0, ((i + 0.5) * w - fold) / r)); // how far round the roll this strip is
      const a = (-rad * 180) / Math.PI;
      hinges[i].style.transform = `rotateY(${(a - prev).toFixed(2)}deg)`;
      // Light from the upper left: paper tilted towards it brightens, paper edge-on to it darkens. Flat paper stays as is.
      // Each strip blends from the shade of the one before to its own, so the roll reads as a curve, not a row of bars.
      hinges[i].style.setProperty('--l', tone(prevRad));
      hinges[i].style.setProperty('--r', tone(rad));
      prevRad = rad;
      x += w * Math.cos(rad);
      maxX = Math.max(maxX, x);
      prev = a;
    }
    // The page's shadow on the sheet beneath, as wide as the curl still reaches over it.
    cast.style.width = `${Math.max(0, maxX - Math.max(0, fold))}px`;
    cast.style.left = `${Math.max(0, fold)}px`;
    cast.style.opacity = maxX > 1 ? String(0.5 * Math.sin(Math.PI * clamp01((W - fold) / (W + r)))) : '0';
  };
  const update = (t: number) => draw(foldAt(t * t * (3 - 2 * t)));
  return { el: wrap, update, draw, W, r, x0 };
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
  const inked = useRef(new Set<number>());
  const drag = useRef<null | { ctx: NonNullable<ReturnType<typeof begin>>; fold: number; startX: number; from: number }>(null);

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
      // Headlines ink in the first time a page is shown (CSS waits for the turn to finish).
      if (on && !inked.current.has(k)) { inked.current.add(k); leaf.classList.add('inked'); }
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

  /** Builds the sheet for a turn to page n and puts the destination underneath; null if the turn cannot start. */
  const begin = (n: number) => {
    const st = stage.current;
    const from = leaves.current[cur];
    const to = leaves.current[n];
    if (!st || !from || !to) return null;
    onBeforeTurn?.(n);
    const fwd = n > cur;
    // The sheet is a copy of the page that moves: the old page going forward, the new page coming back.
    const rect = st.getBoundingClientRect();
    const src = fwd ? from : to;
    const H = Math.min(src.scrollHeight, Math.max(200, window.innerHeight - Math.max(rect.top, 0)));
    const sheet = makeSheet(src, st.clientWidth, H, window.innerHeight / 2 - rect.top);
    st.append(sheet.el);
    fit(n);
    if (fwd) show(n); // the new page is already waiting underneath
    return { sheet, fwd, n, left: rect.left };
  };

  const go = (n: number) => {
    if (busy.current || n < 0 || n >= pages.length || n === cur || !stage.current) return;
    if (reduceMotion) { onBeforeTurn?.(n); setCur(n); onTurn?.(n); return; }
    const ctx = begin(n);
    if (!ctx) return;
    const { sheet, fwd } = ctx;
    busy.current = true;
    onTurn?.(n);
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

  // Drag a page by its edge: the right edge pulls the page forward, the left edge pulls the last one back.
  const grab = (e: PointerEvent, fwd: boolean) => {
    const n = fwd ? cur + 1 : cur - 1;
    if (busy.current || e.button !== 0 || n < 0 || n >= pages.length) return;
    const ctx = begin(n);
    if (!ctx) return;
    busy.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const fold = fwd ? ctx.sheet.W : -ctx.sheet.r;
    ctx.sheet.draw(fold);
    drag.current = { ctx, fold, startX: e.clientX, from: fold };
  };
  const moveDrag = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const { sheet } = d.ctx;
    d.fold = Math.min(sheet.W, Math.max(-sheet.r, d.from + e.clientX - d.startX));
    sheet.draw(d.fold);
  };
  const letGo = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const { sheet, fwd, n } = d.ctx;
    const p = (sheet.W - d.fold) / (sheet.W + sheet.r); // how far over: 0 flat, 1 gone
    const done = fwd ? p > 0.3 : p < 0.7;
    const target = done === fwd ? -sheet.r : sheet.W; // forward ends rolled away, back ends laid flat
    const start = d.fold, t0 = performance.now();
    const tick = (now: number) => {
      const k = clamp01((now - t0) / 320);
      sheet.draw(start + (target - start) * (1 - (1 - k) * (1 - k)));
      if (k < 1) { raf.current = requestAnimationFrame(tick); return; }
      sheet.el.remove();
      if (done) { setCur(n); show(n); fit(n); onTurn?.(n); }
      else { show(cur); fit(cur); }
      busy.current = false;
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
        {!reduceMotion && [false, true].map(fwd => (fwd ? cur < pages.length - 1 : cur > 0) && (
          <div
            key={String(fwd)}
            className={`book-edge ${fwd ? 'r' : 'l'}`}
            aria-hidden="true"
            title={fwd ? 'Drag to turn the page' : 'Drag to turn back'}
            onPointerDown={e => grab(e, fwd)}
            onPointerMove={moveDrag}
            onPointerUp={letGo}
            onPointerCancel={letGo}
          />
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
