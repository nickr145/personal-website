import { useState, useRef, useEffect, Fragment } from 'preact/compat';
import type { ComponentChildren } from 'preact';

/**
 * "Full write-up" toggle in the spirit of Riddle's diary: opening writes the text onto the page word by word,
 * closing lets the ink soak back into the paper before the block collapses.
 * With `farewell`, a line of text shows on the blank page for a moment and the space folds away.
 */
type Words = (text: string) => ComponentChildren;
type Phase = 'closed' | 'writing' | 'dissolving' | 'farewell' | 'collapsing';

const DISSOLVE_MS = 1300; // longest per-word delay (450ms) + the dissolve itself (800ms) + a beat
const FAREWELL_MS = 2000;
const COLLAPSE_MS = 650;

const words = (text: string, c: { n: number }) =>
  text.split(/\s+/).filter(Boolean).map((word) => {
    const i = c.n++;
    return (
      <Fragment key={i}>
        <span className="w" style={`--i:${i};--r:${(i * 7919) % 450}ms`}>{word}</span>{' '}
      </Fragment>
    );
  });

export function Inkwell({ sr, open = 'Click to read full story', close = 'Click to hide', farewell, children }: {
  sr: string; open?: string; close?: string; farewell?: string; children: (w: Words) => ComponentChildren;
}) {
  const [phase, setPhase] = useState<Phase>('closed');
  const id = useRef(`ink-${Math.random().toString(36).slice(2, 8)}`).current;

  // dissolving -> (farewell -> collapsing ->) closed, each after its own delay
  useEffect(() => {
    const next: Partial<Record<Phase, [Phase, number]>> = {
      dissolving: [farewell ? 'farewell' : 'closed', DISSOLVE_MS],
      farewell: ['collapsing', FAREWELL_MS],
      collapsing: ['closed', COLLAPSE_MS],
    };
    const n = next[phase];
    if (!n) return;
    const t = setTimeout(() => setPhase(n[0]), n[1]);
    return () => clearTimeout(t);
  }, [phase]);

  const c = { n: 0 };
  const content = phase === 'closed' ? null : children((t) => words(t, c));
  const step = Math.min(45, 3000 / Math.max(c.n, 1)); // long write-ups still finish in about 3 seconds

  const toggle = () => {
    if (phase === 'closed') return setPhase('writing');
    if (phase !== 'writing') return;
    setPhase(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'closed' : 'dissolving');
  };
  const isOpen = phase === 'writing' || phase === 'dissolving' || phase === 'farewell';

  return (
    <div className={`more more--${phase}`}>
      <button type="button" className="more-toggle" aria-expanded={isOpen} aria-controls={id} onClick={toggle}>
        {isOpen ? close : open}<span className="sr-only"> {sr}</span>
        <i aria-hidden="true">{isOpen ? '↑' : '↓'}</i>
      </button>
      {content && (
        <div className="more-fold"><div className="more-fold-in">
          <div id={id} className="more-body" style={`--step:${step}ms`}>{content}</div>
          {farewell && (phase === 'farewell' || phase === 'collapsing') && <p className="mischief">{farewell}</p>}
        </div></div>
      )}
    </div>
  );
}
