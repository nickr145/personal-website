import { useEffect, useRef, useState, Fragment } from 'preact/compat';
import type { ComponentChildren } from 'preact';

export const roman = (i: number) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i] ?? String(i + 1);

export type SpellItem = { key: string; label: string; pop?: ComponentChildren };
export type SpellRow = { kicker: string; title: string; items: SpellItem[] };

/** The wand light follows the pointer across a row. */
export function lumos(e: PointerEvent, row = e.currentTarget as HTMLElement) {
  const r = row.getBoundingClientRect();
  row.style.setProperty('--mx', `${e.clientX - r.left}px`);
  row.style.setProperty('--my', `${e.clientY - r.top}px`);
}

/** A spellbook page: one chapter per row. Labels stay plain text; an item with `pop` opens a parchment note on click. The magic is decoration only. */
export function Spellbook({ rows, hint }: { rows: SpellRow[]; hint: string }) {
  const box = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [pop, setPop] = useState<{ id: string; x: number; y: number } | null>(null);

  // Click an item to open its note under it; click it again, press Esc, click elsewhere or resize to close.
  const toggle = (e: MouseEvent, id: string) => {
    const w = wrap.current!.getBoundingClientRect(), r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setPop(p => (p?.id === id ? null : { id, x: r.left + r.width / 2 - w.left, y: r.bottom - w.top }));
  };
  useEffect(() => {
    if (!pop) return;
    const close = () => setPop(null);
    const away = (e: Event) => { if (!(e.target as Element).closest('[data-pop], .skill-pop')) close(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    addEventListener('resize', close);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); removeEventListener('resize', close); };
  }, [pop]);

  // Rows wait for the page to scroll into view, then write themselves in. Without JS or with reduced motion they just sit there.
  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    el.classList.add('pre');
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.classList.replace('pre', 'in');
      io.disconnect();
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const open = pop && rows.flatMap(r => r.items).find(i => i.key === pop.id);

  return (
    <div className="skills-wrap" ref={wrap}>
      <div className="skills" ref={box}>
        {[1, 2, 3, 4, 5, 6].map(n => <i key={n} className={`spark s${n}`} aria-hidden="true">✦</i>)}
        <dl>
          {rows.map((row, i) => (
            <div key={row.title} style={`--n:${i}`} onPointerMove={lumos}>
              <dt>
                <small aria-hidden="true">{row.kicker}</small>
                <span className="sk-cat">{row.title}</span>
              </dt>
              <dd>
                {row.items.map((item) => {
                  return (
                    <Fragment key={item.key}>
                      {item.pop
                        ? <button type="button" data-pop className="sk sk-note" aria-expanded={pop?.id === item.key} aria-controls={pop?.id === item.key ? 'skill-pop' : undefined} onClick={(e) => toggle(e, item.key)}>{item.label}</button>
                        : <span className="sk">{item.label}</span>}
                      {' '}
                    </Fragment>
                  );
                })}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="skills-hint"><span aria-hidden="true">✦ </span>{hint}</p>
      {pop && open && (
        <div key={pop.id} id="skill-pop" className="skill-pop" role="note" style={`--x:${pop.x}px;top:${pop.y + 8}px`}>
          <b>{open.label}</b>
          {open.pop}
        </div>
      )}
    </div>
  );
}
