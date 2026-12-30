import { useEffect, useRef, useState } from 'preact/hooks';

const NAME = 'Nicholas Rebello';
// Seconds. LEAD is also read by the CSS. STEP is the time the quill spends on each letter (jittered per letter); raise it to write slower.
const LEAD = 0.5, STEP = 0.4, SPACE = 0.25, TAIL = 0.9;

// Once per browser session, only when the page is at the top, never with reduced motion.
const shouldWrite = () => {
  try {
    return !sessionStorage.getItem('name-written') && !matchMedia('(prefers-reduced-motion: reduce)').matches && scrollY < 200;
  } catch { return false; }
};

// One time slot per letter: the quill finishes a letter before starting the next. Spaces are just a lift of the pen.
const makeSlots = () => {
  const starts: number[] = [], durs: number[] = [];
  let t = 0;
  for (const ch of NAME) {
    const d = ch === ' ' ? SPACE : STEP * (0.8 + Math.random() * 0.45);
    starts.push(t); durs.push(d); t += d;
  }
  return { starts, durs };
};

const isTall = (ch: string) => /[A-Zhlbd]/.test(ch);

/** The headline, traced letter by letter in ink: the quill draws each outline, then the ink soaks in. The text itself is always the real heading. */
export function Nameplate() {
  const [phase, setPhase] = useState<'off' | 'wait' | 'go'>(() => (shouldWrite() ? 'wait' : 'off'));
  const [{ starts, durs }] = useState(makeSlots);
  const h1 = useRef<HTMLHeadingElement>(null);
  const quill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (phase === 'wait') {
      sessionStorage.setItem('name-written', '1');
      // Measure after the blackletter font has loaded (or give up waiting after 1.5s).
      const t = setTimeout(() => setPhase('go'), 1500);
      document.fonts.ready.then(() => { clearTimeout(t); setPhase('go'); });
      return () => clearTimeout(t);
    }
    if (phase !== 'go' || !h1.current || !quill.current) return;
    const q = quill.current;
    const spans = Array.from(h1.current.querySelectorAll<HTMLElement>('.name-ch'));
    const base = (s: HTMLElement) => s.offsetTop + s.offsetHeight * 0.78;
    const n = spans.length, end = LEAD + starts[n - 1] + durs[n - 1], total = end + TAIL;
    let prev = 0; // offsets must never decrease; float rounding can nudge one a hair backwards, so clamp
    const at = (t: number, x: number, y: number, rot = 0, opacity = 1): Keyframe => ({ offset: (prev = Math.min(1, Math.max(prev, t / total))), opacity, transform: `translate(${x}px,${y}px) rotate(${rot}deg)` });
    const last = spans[n - 1], lastX = last.offsetLeft + last.offsetWidth;
    const frames: Keyframe[] = [at(0, spans[0].offsetLeft + 46, base(spans[0]) - 60, 8, 0)];
    spans.forEach((s, i) => {
      const t0 = LEAD + starts[i], d = durs[i], L = s.offsetLeft, W = s.offsetWidth, b = base(s);
      if (NAME[i] === ' ') { frames.push(at(t0, L, b - 18, 10)); return; } // pen lifts between the names
      // Each letter is drawn in strokes: in, up, down to the baseline, a curl, then out the right side. Tall letters reach higher.
      const h = s.offsetHeight * (isTall(NAME[i]) ? 0.55 : 0.36), tilt = (i % 3 - 1) * 3;
      const stroke: [number, number, number, number][] = [[0, 0.08, -0.2, -5], [0.25, 0.35, -0.95, 4], [0.5, 0.6, 0, -3], [0.75, 0.82, -0.5, 5], [1, 1, 0, 0]];
      for (const [f, fx, fy, r] of stroke) frames.push(at(t0 + d * f, L + W * fx, b + h * fy, tilt + r));
    });
    frames.push(at(end, lastX, base(last), 0));
    frames.push(at(total, lastX + 40, base(last) - 64, 10, 0));
    let a: Animation;
    try { a = q.animate(frames, { duration: total * 1000, easing: 'linear', fill: 'forwards' }); }
    catch { setPhase('off'); return; } // never leave the name half-hidden
    a.onfinish = () => setPhase('off'); // everything is inked by now: drop the tracing layer

    // Any click, key press or scroll finishes the write at once.
    const skip = () => setPhase('off');
    const evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    evs.forEach(e => addEventListener(e, skip, { once: true, passive: true }));
    return () => { a.cancel(); evs.forEach(e => removeEventListener(e, skip)); };
  }, [phase]);

  return (
    <h1
      ref={h1}
      className={`nameplate${phase === 'wait' ? ' ink-wait' : phase === 'go' ? ' ink-go' : ''}`}
      aria-label={NAME}
      style={`--lead:${LEAD}s`}
    >
      {[...NAME].map((ch, i) => (
        <span key={i} className="name-ch" aria-hidden="true" style={`--i:${i};--d:${starts[i].toFixed(3)}s;--w:${durs[i].toFixed(3)}s;--L:${isTall(ch) ? 7 : 4.5}em`}>
          {/* Zero-width (net) inline svg: its bottom edge sits on the baseline, so the outline lands exactly on the letter. */}
          {phase === 'go' && ch !== ' ' && <svg className="trace" width="1" height="1" focusable="false"><text y="1">{ch}</text></svg>}
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
      {phase !== 'off' && (
        <span ref={quill} className="quill" aria-hidden="true">
          <svg viewBox="0 0 36 36" width="36" height="36" focusable="false">
            <path d="M34 1C26 3 16 10 12 22C18 20 26 14 34 1Z" fill="var(--card-bg)" stroke="var(--ink)" stroke-width="0.9" stroke-linejoin="round" />
            <path d="M2 34L30 6" stroke="var(--ink)" stroke-width="1.2" stroke-linecap="round" />
            <path d="M24 12L16 12M27 8L20 7M21 16L14 17" stroke="var(--ink)" stroke-width="0.5" opacity="0.6" />
            <path d="M2 34L5.5 29.5" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round" />
          </svg>
        </span>
      )}
    </h1>
  );
}
