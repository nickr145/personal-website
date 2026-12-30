import { useEffect, useRef } from 'preact/hooks';

const LINES = [
  'Crookshanks is not amused.',
  'Crookshanks has seen a rat. Probably.',
  'Crookshanks regrets nothing.',
  'Crookshanks demands a better view.',
];
const W = 126, SC = W / 140;     // sprite width in px; viewBox is 140 x 90, paws rest on y = 84
const SPEED = 215;               // px per second at a full run
const STAY = 80;                 // he stops this far from the pointer instead of on top of it
const RUN_MS = 25000;            // then he wanders off
const PAWS = 14;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
type S = { x: number; v: number };
const sp = (x = 0): S => ({ x, v: 0 });
// Damped spring: overshoots and settles instead of easing linearly.
const spring = (s: S, to: number, dt: number, k = 170, c = 15) => { s.v += (k * (to - s.x) - c * s.v) * dt; s.x += s.v * dt; };
const T = (el: Element, v: string) => el.setAttribute('transform', v);

// Body outlines (viewBox px). Each is drawn once as the fur and again as the clip for stripes.
const BODY_W = 'M24 46C24 34 38 29 54 30C68 31 80 29 92 30C100 31 105 36 106 44C107 52 102 60 92 61C80 62 70 57 58 58C48 59 40 62 32 60C25 58 23 52 24 46Z';
const BODY_S = 'M80 27C66 34 44 42 30 56C18 68 14 78 18 84L104 84C104 70 106 56 102 44C100 36 94 29 88 27Z';
const THIGH = 'M24 84C14 70 24 53 42 51C58 50 69 62 65 74C64 79 63 82 63 84Z';
const TAIL_S = 'M0 0C-14 4-20-10-14-24C-10-33-2-34 2-28';
const BODY_Z = 'M13 84C9 67 28 51 56 49C84 47 108 55 112 71C114 80 109 84 101 84Z';

const UP_F = 'M-4.2-2C-5 5-4.4 10-3.4 14.5L3.4 14.5C4.4 10 5.2 5 4.4-2Z';
const LO_F = 'M-3.1-.5C-3.2 5-3 10-3 13L3 13C3 10 3.2 5 3.1-.5Z';
const UP_H = 'M-7-3C-9 5-6 12-3.5 16L3.8 16C6 10 8 4 6.5-3Z';
const LO_H = 'M-3.4-.5C-3.4 4-3.1 8-3 11L3 11C3.1 8 3.4 4 3.4-.5Z';
const UP_S = 'M-4.6-2C-5.4 6-4.8 13-3.8 20L3.8 20C4.8 13 5.6 6 4.6-2Z';
const LO_S = 'M-3.4-.5C-3.5 6-3.3 13-3.2 19L3.2 19C3.3 13 3.5 6 3.4-.5Z';

/** A near-or-far leg: upper segment (pivot at the origin) with a lower segment and paw hanging from its end. */
function Leg({ j, up, lo, len, pawY, far }: { j: string; up: string; lo: string; len: number; pawY: number; far?: boolean }) {
  const f = far ? 'Far' : '';
  return (
    <g data-j={j}>
      <path d={up} fill={`url(#fur${f})`} />
      <g data-j={`${j}L`} transform={`translate(0 ${len})`}>
        <path d={lo} fill={`url(#sock${f})`} />
        <ellipse cx=".8" cy={pawY} rx="5.2" ry="3" fill={far ? '#cdb996' : '#f4e6cc'} />
      </g>
    </g>
  );
}

/** Easter egg: Crookshanks, a ginger tabby, chases your pointer, naps when you stop, and leaves after a while. Decorative only. */
export function CatEgg({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = root.current!;
    const el = wrap.querySelector('.cat') as HTMLElement;
    const svg = el.querySelector('svg')!;
    const shadow = el.querySelector('.cat-shadow') as HTMLElement;
    const say = el.querySelector('.cat-bubble') as HTMLElement;
    const pool = [...wrap.querySelectorAll('.paw')] as HTMLElement[];
    const j = (n: string) => svg.querySelector(`[data-j="${n}"]`)!;
    const R = {
      root: j('root'), head: j('head'), earN: j('earN'), earF: j('earF'),
      eyeN: j('eyeN'), eyeF: j('eyeF'), pupN: j('pupN'), pupF: j('pupF'), shut: j('shut'),
      tailW: j('tailW'), tailS: j('tailS'), bodyS: j('bodyS'), bodyZ: j('bodyZ'),
      fn: j('fn'), fnL: j('fnL'), ff: j('ff'), ffL: j('ffL'), hn: j('hn'), hnL: j('hnL'), hf: j('hf'), hfL: j('hfL'),
      sn: j('sn'), snL: j('snL'),
    };
    const show = () => { say.textContent = LINES[Math.floor(Math.random() * LINES.length)]; say.classList.add('show'); };
    let closed = false;
    const finish = () => { if (closed) return; closed = true; wrap.classList.add('bye'); setTimeout(onDone, 300); };

    const vw = () => innerWidth, vh = () => innerHeight;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ── state ──
    let x = -90, y = vh() * 0.7;                 // feet position (screen px)
    let tx = vw() * 0.6, ty = vh() * 0.6;        // pointer
    let vx = 0, vy = 0, speed = 0, phase = 0, dir = 1;
    let state = 'run', idleSince = 0, paused = 0, leaving: { x: number; y: number } | null = null;
    let travelled = 0, pawIdx = 0, raf = 0, last = 0, hover = false;
    let hopY = 0, hopV = 0;                       // real gravity hop (jump when startled or pouncing)
    const lean = sp(), sq = sp(), tail = sp(-10), gaze = sp(), earN = sp(), earF = sp();
    const hx = sp(104), hy = sp(40), hr = sp(0);
    const lim = { fu: sp(), fl: sp(), su: sp(), sl: sp() };
    let nextBlink = 2500, blinkAt = -1, nextTwitch = 3000, twitchUntil = 0, twitchSide = 1;
    const start = performance.now();

    const pose = (p: string) => { if (el.dataset.pose !== p) el.dataset.pose = p; };
    const pointer = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; };
    const exitPoint = () => ({ x: x < vw() / 2 ? -110 : vw() + 110, y: clamp(y + rand(-120, 120), 70, vh() - 6) });
    const headWorld = () => { const r = el.getBoundingClientRect(); const u = hx.x / 140 * r.width; return { x: dir > 0 ? r.left + u : r.right - u, y: r.top + hy.x * SC }; };
    const hop = (v: number) => { if (hopY >= -0.5) hopV = v; sq.v += 0.9; };
    const down = (e: PointerEvent) => {                   // click near him: he pounces at it
      pointer(e);
      const h = headWorld(); if (Math.hypot(e.clientX - h.x, e.clientY - h.y) < 170) hop(-330);
    };
    const onClick = () => { show(); paused = performance.now() + 1800; hop(-300); setTimeout(() => say.classList.remove('show'), 1700); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(); };
    const dropPaw = (dx: number, dy: number) => {
      const p = pool[pawIdx++ % pool.length], side = pawIdx % 2 ? 6 : -6, len = Math.hypot(dx, dy) || 1;
      p.style.transform = `translate(${x + (-dy / len) * side}px, ${y - 2 + (dx / len) * side}px) rotate(${Math.atan2(dy, dx) + Math.PI / 2}rad)`;
      p.classList.remove('on'); void p.offsetWidth; p.classList.add('on');
    };

    // Write every joint. Positions and angles are plain SVG transforms, so it behaves the same in Safari, Chrome and Firefox.
    const apply = (t: number, dt: number) => {
      const f = clamp(speed / SPEED, 0, 1), run = state === 'run';
      const A = 12 + 24 * f;
      const leg = (u: Element, l: Element, px: number, py: number, ph: number, hind: boolean, extra = 0) => {
        const s = Math.sin(ph), c = Math.max(0, Math.cos(ph));
        T(u, `translate(${px} ${py}) rotate(${(hind ? -A * 0.85 * s - 8 : -A * s) + extra})`);
        T(l, `translate(0 ${hind ? 16 : 14}) rotate(${hind ? 16 + 38 * c * f : 5 + 40 * c * f})`);
      };
      if (run) {
        leg(R.fn, R.fnL, 92, 52, phase, false); leg(R.hf, R.hfL, 38, 52, phase, true);
        leg(R.ff, R.ffL, 97, 52, phase + Math.PI, false); leg(R.hn, R.hnL, 33, 52, phase + Math.PI, true);
      }
      // sitting / grooming foreleg (near one lifts to the mouth)
      const g = state === 'groom';
      spring(lim.su, g ? -40 : 0, dt, 120, 13); spring(lim.sl, g ? -60 + 10 * Math.sin(t / 110) : 0, dt, 120, 13);
      T(R.sn, `translate(92 44) rotate(${lim.su.x})`); T(R.snL, `translate(0 20) rotate(${lim.sl.x})`);

      const bob = run ? -1.8 * Math.abs(Math.sin(phase)) * f : 0;
      T(R.root, `translate(0 ${hopY + bob}) rotate(${lean.x} 70 84) translate(70 84) scale(${1 + sq.x * 0.5} ${1 - sq.x}) translate(-70 -84)`);

      // body breathing
      const br = state === 'sleep' ? 0.028 : 0.012;
      T(R.bodyS, `translate(60 84) scale(1 ${1 + br * Math.sin(t / 700)}) translate(-60 -84)`);
      T(R.bodyZ, `translate(60 84) scale(1 ${1 + 0.03 * Math.sin(t / 620)}) translate(-60 -84)`);

      // tail
      const swish = state === 'sit' || state === 'groom';
      spring(tail, hover ? -26 : run ? -8 + 7 * Math.sin(phase / 2) : swish ? 4 * Math.sin(t / 500) : 0, dt, 60, 7);
      T(R.tailW, `translate(26 44) rotate(${tail.x})`);
      T(R.tailS, `translate(18 80) rotate(${tail.x * 0.35})`);

      // head: anchor per pose, then look toward the pointer
      const P = state === 'run' ? [104, 40, 0] : state === 'sit' ? [86, 29, 0] : state === 'groom' ? [94, 35, 36 + 4 * Math.sin(t / 110)] : [80, 66, 14];
      spring(hx, P[0], dt, 110, 14); spring(hy, P[1] + (run ? -1.4 * Math.sin(phase * 2) * f : 0), dt, 110, 14);
      const h = headWorld(), dx = (tx - h.x) * dir, dy = ty - h.y;
      const near = Math.hypot(tx - h.x, ty - h.y) < 170 && state !== 'sleep';
      spring(gaze, state === 'sleep' || state === 'groom' ? 0 : clamp(Math.atan2(dy, Math.max(dx, 40)) * 57.3 * 0.55, -24, 24) + (hover ? -8 : 0), dt, 90, 12);
      spring(hr, P[2], dt, 110, 14);
      T(R.head, `translate(${hx.x} ${hy.x}) rotate(${hr.x + gaze.x}) scale(1.1)`);

      // ears: forward when something is near, flat when asleep, with the odd twitch
      const tw = t < twitchUntil;
      spring(earN, (state === 'sleep' ? -10 : near ? 8 : 0) + (tw && twitchSide > 0 ? -14 : 0), dt, 300, 22);
      spring(earF, (state === 'sleep' ? -12 : near ? 9 : 0) + (tw && twitchSide < 0 ? -14 : 0), dt, 300, 22);
      T(R.earN, `translate(12 -16) rotate(${earN.x}) translate(-12 16)`); T(R.earF, `translate(25 -15) rotate(${earF.x}) translate(-25 15)`);

      // eyes: pupils follow the pointer and widen when it is close; occasional blink
      const sl = state === 'sleep';
      let lid = 1;
      if (blinkAt >= 0) { const p = (t - blinkAt) / 150; if (p >= 1) blinkAt = -1; else lid = 1 - 0.92 * Math.sin(Math.PI * p); }
      const px = clamp(dx / 60, -1, 1) * 1.3, py = clamp(dy / 60, -1, 1) * 1.1, wide = near ? 1.5 : 1;
      T(R.eyeN, `translate(19.5 -5.4) scale(1 ${lid}) translate(-19.5 5.4)`);
      T(R.eyeF, `translate(30.5 -7) scale(1 ${lid}) translate(-30.5 7)`);
      T(R.pupN, `translate(${19.5 + px} ${-5.4 + py}) scale(${wide} 1)`);
      T(R.pupF, `translate(${30.5 + px * 0.7} ${-7 + py}) scale(${wide} 1)`);
      R.eyeN.setAttribute('opacity', sl ? '0' : '1'); R.eyeF.setAttribute('opacity', sl ? '0' : '1'); R.shut.setAttribute('opacity', sl ? '1' : '0');

      // ground shadow shrinks as he leaves the ground
      shadow.style.transform = `scale(${1 - clamp(-hopY / 90, 0, 0.5)}, 1)`;
      shadow.style.opacity = String(1 - clamp(-hopY / 70, 0, 0.6));
    };

    // Reduced motion: no chasing. He sits in the corner and says hello.
    if (reduce) {
      x = vw() - 80; y = vh() - 20; dir = -1;
      el.dataset.dir = 'l'; pose('sit'); state = 'sit';
      el.style.transform = `translate3d(${x - W / 2}px, ${y - 84 * SC}px, 0)`;
      apply(0, 0.016); show();
      const t = setTimeout(finish, 6000);
      el.addEventListener('click', onClick);
      return () => { clearTimeout(t); el.removeEventListener('click', onClick); };
    }

    const loop = (t: number) => {
      const dt = Math.min(0.033, (t - (last || t)) / 1000); last = t;
      const now = performance.now();
      if (!leaving && now - start > RUN_MS) leaving = exitPoint();
      if (paused && now > paused) { paused = 0; leaving = exitPoint(); }

      const goal = leaving ?? { x: tx, y: clamp(ty + 26, 70, vh() - 6) };
      const dx = goal.x - x, dy = goal.y - y, dist = Math.hypot(dx, dy) || 1;
      const frozen = paused > 0;
      const want = frozen ? 0 : leaving ? SPEED * 1.35 : dist > STAY ? Math.min(SPEED, 30 + (dist - STAY) * 3.2) : 0;
      const k = 1 - Math.exp(-7 * dt);
      vx += (dx / dist * want - vx) * k; vy += (dy / dist * want - vy) * k;
      const prev = speed; speed = Math.hypot(vx, vy);
      x += vx * dt; y += vy * dt;
      travelled += speed * dt;
      if (travelled > 70 && state === 'run') { travelled = 0; dropPaw(vx, vy); }

      // gravity hop
      if (hopV || hopY < 0) { hopV += 1900 * dt; hopY += hopV * dt; if (hopY >= 0) { hopY = 0; if (hopV > 200) sq.v -= 0.7; hopV = 0; } }
      spring(sq, 0, dt, 260, 16);
      spring(lean, state === 'run' ? clamp((speed - prev / 1) * 0 + speed / SPEED * 5, 0, 5.5) : 0, dt, 90, 10);

      // state machine
      const moving = speed > 22 || (leaving != null);
      if (moving) { if (state === 'sleep') hop(-260); state = 'run'; idleSince = 0; phase += speed * dt * 0.0898; pose('walk'); }
      else if (speed < 8 || frozen) {
        if (!idleSince) idleSince = t;
        const idle = t - idleSince;
        if (state === 'run') { if (idle > 280) state = 'sit'; }
        else state = idle < 3000 ? 'sit' : idle < 7000 ? 'groom' : 'sleep';
        if (state !== 'run') pose(state === 'sleep' ? 'sleep' : 'sit');
        if (Math.abs(tx - x) > 40 && state !== 'sleep' && !frozen) dir = tx > x ? 1 : -1;   // he looks at you
      }
      if (moving && Math.abs(vx) > 14) dir = vx > 0 ? 1 : -1;
      el.dataset.dir = dir > 0 ? 'r' : 'l';
      el.dataset.state = state;

      // idle fidgets
      if (t > nextBlink) { blinkAt = t; nextBlink = t + rand(2500, 6000); }
      if (t > nextTwitch) { twitchUntil = t + 130; twitchSide = Math.random() < 0.5 ? 1 : -1; nextTwitch = t + rand(2200, 5500); }

      el.style.transform = `translate3d(${x - W / 2}px, ${y - 84 * SC}px, 0)`;
      apply(t, dt);

      if (leaving && (x < -100 || x > vw() + 100)) { closed = true; return onDone(); }
      raf = requestAnimationFrame(loop);
    };

    const enter = () => { hover = true; hop(-180); };
    const leave = () => { hover = false; };
    addEventListener('pointermove', pointer);
    addEventListener('pointerdown', down);
    addEventListener('keydown', onKey);
    el.addEventListener('click', onClick);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', pointer);
      removeEventListener('pointerdown', down);
      removeEventListener('keydown', onKey);
      el.removeEventListener('click', onClick);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  const stripes = 'M44 31C46 38 45 44 42 49M54 30C57 38 56 45 53 51M64 31C67 39 66 46 63 52M74 30C77 38 76 44 73 50M84 30C86 37 86 43 83 47M96 33C99 38 99 44 97 48';
  return (
    <div className="cat-egg" ref={root} aria-hidden="true">
      <div>{Array.from({ length: PAWS }, (_, i) => <i key={i} className="paw" />)}</div>
      <div className="cat" data-dir="r" data-state="run" data-pose="walk" style="transform:translate3d(-300px,-300px,0)">
        <div className="cat-bubble" />
        <span className="zz z1">z</span><span className="zz z2">z</span>
        <div className="cat-shadow" />
        <svg viewBox="0 0 140 90" width={W} height={W * 90 / 140} focusable="false">
          <defs>
            <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9561a" /><stop offset=".55" stop-color="#d9832b" /><stop offset="1" stop-color="#eeb56c" /></linearGradient>
            <linearGradient id="furFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f4614" /><stop offset="1" stop-color="#b66e28" /></linearGradient>
            <linearGradient id="sock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e29a45" /><stop offset=".55" stop-color="#f1d8b0" /><stop offset="1" stop-color="#f6ead2" /></linearGradient>
            <linearGradient id="sockFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8621f" /><stop offset="1" stop-color="#cdb28a" /></linearGradient>
            <linearGradient id="bodyG" gradientUnits="userSpaceOnUse" x1="0" y1="18" x2="0" y2="84"><stop offset="0" stop-color="#a84d15" /><stop offset=".4" stop-color="#d4802b" /><stop offset=".8" stop-color="#eaaa5e" /><stop offset="1" stop-color="#f6d49e" /></linearGradient>
            <radialGradient id="headG" cx=".55" cy=".45" r=".7"><stop offset="0" stop-color="#e79a40" /><stop offset=".7" stop-color="#cf7a27" /><stop offset="1" stop-color="#a9521a" /></radialGradient>
            <radialGradient id="iris" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#e9d45a" /><stop offset=".7" stop-color="#b8a22a" /><stop offset="1" stop-color="#6d6618" /></radialGradient>
            <clipPath id="clipW"><path d={BODY_W} /></clipPath>
            <clipPath id="clipS"><path d={BODY_S} /></clipPath>
            <clipPath id="clipT"><path d={THIGH} /></clipPath>
            <linearGradient id="thighG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e29a46" /><stop offset="1" stop-color="#c06a1f" /></linearGradient>
            <clipPath id="clipZ"><path d={BODY_Z} /></clipPath>
            <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".6" /></filter>
            {/* Fur: ragged edges plus a fine grain so the shapes read as hair, not flat colour. */}
            <filter id="fuzz" filterUnits="userSpaceOnUse" x="-12" y="-12" width="170" height="116" color-interpolation-filters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="4" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="d" />
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 .25  0 0 0 0 .1  0 0 0 0 .02  1.25 0 0 0 -.5" result="grain" />
              <feComposite in="grain" in2="d" operator="in" result="g" />
              <feMerge><feMergeNode in="d" /><feMergeNode in="g" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#fuzz)">
            <g data-j="root">
              {/* WALKING */}
              <g className="pose pw">
                <g data-j="tailW">
                  <path d="M0 0C-10-2-16-10-15-20C-14-28-9-33-4-34" fill="none" stroke="#c8701f" stroke-width="5.6" stroke-linecap="round" />
                  <path d="M0 0C-10-2-16-10-15-20C-14-28-9-33-4-34" fill="none" stroke="#5f2a0b" stroke-width="5.7" stroke-dasharray="2.4 4.2" opacity=".5" />
                  <circle cx="-4" cy="-34" r="2.9" fill="#40200a" />
                </g>
                <Leg j="hf" up={UP_H} lo={LO_H} len={16} pawY={12.4} far />
                <Leg j="ff" up={UP_F} lo={LO_F} len={14} pawY={14.4} far />
                <path d={BODY_W} fill="url(#bodyG)" />
                <g clip-path="url(#clipW)">
                  <path d={stripes} fill="none" stroke="#6e330d" stroke-width="3.3" stroke-linecap="round" opacity=".6" filter="url(#soft)" />
                  <path d="M28 52C34 60 44 62 54 58" fill="none" stroke="#fff3d9" stroke-width="3" opacity=".25" filter="url(#soft)" />
                </g>
                <path d="M30 38C36 31 46 29 56 30C70 31 82 29 92 30" fill="none" stroke="#ffd9a2" stroke-width="1.5" opacity=".5" filter="url(#soft)" />
                <Leg j="hn" up={UP_H} lo={LO_H} len={16} pawY={12.4} />
                <Leg j="fn" up={UP_F} lo={LO_F} len={14} pawY={14.4} />
              </g>
              {/* SITTING AND GROOMING */}
              <g className="pose ps">
                <g data-j="tailS">
                  <path d={TAIL_S} fill="none" stroke="#c8701f" stroke-width="6" stroke-linecap="round" />
                  <path d={TAIL_S} fill="none" stroke="#5f2a0b" stroke-width="6.1" stroke-dasharray="2.6 4.4" opacity=".5" />
                  <circle cx="2" cy="-28" r="3" fill="#40200a" />
                </g>
                <g transform="translate(102 44)"><path d={UP_S} fill="url(#furFar)" /><g transform="translate(0 20)"><path d={LO_S} fill="url(#sockFar)" /><ellipse cx=".8" cy="20.4" rx="5.2" ry="3" fill="#cdb996" /></g></g>
                <g data-j="bodyS">
                  <path d={BODY_S} fill="url(#bodyG)" />
                  <g clip-path="url(#clipS)">
                    <path d="M74 32C76 40 74 46 70 50M62 36C64 44 62 50 58 54M50 42C52 50 49 56 45 60M40 47C41 54 38 58 34 62" fill="none" stroke="#6e330d" stroke-width="3.2" stroke-linecap="round" opacity=".55" filter="url(#soft)" />
                    <ellipse cx="98" cy="55" rx="7" ry="14" fill="#f6e3c0" opacity=".9" filter="url(#soft)" />
                  </g>
                  <path d="M80 27C66 34 44 42 30 56C20 66 16 76 18 82" fill="none" stroke="#ffd9a2" stroke-width="1.5" opacity=".5" filter="url(#soft)" />
                  <path d={THIGH} fill="url(#thighG)" stroke="#6e330d" stroke-opacity=".4" stroke-width="1.1" />
                  <g clip-path="url(#clipT)"><path d="M26 62C34 56 44 55 52 58M24 70C34 64 46 63 56 67M26 78C36 72 48 71 58 75" fill="none" stroke="#6e330d" stroke-width="2.6" stroke-linecap="round" opacity=".5" filter="url(#soft)" /></g>
                  <ellipse cx="70" cy="82" rx="11.5" ry="3.4" fill="#f4e6cc" />
                </g>
                
              </g>
              {/* SLEEPING */}
              <g className="pose pz">
                <path d="M14 82C34 90 80 90 100 82C110 78 116 72 113 64" fill="none" stroke="#c8701f" stroke-width="6" stroke-linecap="round" />
                <path d="M14 82C34 90 80 90 100 82C110 78 116 72 113 64" fill="none" stroke="#5f2a0b" stroke-width="6.1" stroke-dasharray="2.6 4.4" opacity=".5" />
                <g data-j="bodyZ">
                  <path d={BODY_Z} fill="url(#bodyG)" />
                  <g clip-path="url(#clipZ)"><path d="M30 56C32 66 32 74 30 82M44 52C47 62 47 72 45 82M58 50C61 60 61 70 59 82M72 50C75 60 75 70 73 82M86 52C89 61 89 69 87 78" fill="none" stroke="#6e330d" stroke-width="3.2" stroke-linecap="round" opacity=".55" filter="url(#soft)" /></g>
                  <path d="M18 66C26 56 40 51 56 50C74 49 92 52 104 60" fill="none" stroke="#ffd9a2" stroke-width="1.5" opacity=".5" filter="url(#soft)" />
                </g>
              </g>
              {/* HEAD: origin is the base of the neck, faces right */}
              <g data-j="head">
                                <g data-j="earF"><path d="M15-8C16-18 21-27 29-32C32-27 31-17 28-9L15-5Z" fill="#9a4814" stroke="#5f2a0b" stroke-opacity=".5" stroke-width=".6" stroke-linejoin="round" /><path d="M20-13C21-19 24-24 28-27C29-23 28-18 27-13Z" fill="#c98a77" opacity=".65" /></g>
                <g data-j="earN"><path d="M3-8C3-20 7-30 12-35C18-30 22-22 23-10L3-4Z" fill="#b8631d" stroke="#5f2a0b" stroke-opacity=".5" stroke-width=".6" stroke-linejoin="round" /><path d="M8-14C9-21 10-26 12-30C15-27 17-22 18-15Z" fill="#d89a8a" opacity=".8" /><path d="M7-19C8-24 10-28 12-31" fill="none" stroke="#f1c27d" stroke-width=".7" stroke-linecap="round" opacity=".7" /></g>
                <path d="M-4 4C-6-6-2-16 8-19C16-21 24-18 27-12C30-8 34-5 36 0C37 4 33 7 28 8C24 12 14 13 8 10C4 9-1 8-4 4Z" fill="url(#headG)" />
                <ellipse cx="29" cy="3.4" rx="7.2" ry="5" fill="#f6e3c0" />
                <ellipse cx="21" cy="10" rx="7.5" ry="2.8" fill="#f6e3c0" opacity=".9" />
                <path d="M8-17C9-13 9-10 8-7M14-18C15-14 15-11 14-8M20-17C20-14 20-12 19-10M2 0C8 1 13 2 16 5M3-6C8-5 12-4 15-2" fill="none" stroke="#6e330d" stroke-width="1.5" stroke-linecap="round" opacity=".6" />
                
                <g data-j="eyeF"><path d="M26.8-7Q31.5-12 36-7Q31.5-3.6 26.8-7Z" fill="url(#iris)" stroke="#3a1c08" stroke-opacity=".55" stroke-width=".4" /><ellipse data-j="pupF" rx=".9" ry="2.5" fill="#120a02" /></g>
                <g data-j="eyeN"><path d="M13-4.8Q19.5-12 26.5-4.8Q19.5.6 13-4.8Z" fill="url(#iris)" stroke="#3a1c08" stroke-opacity=".55" stroke-width=".4" /><ellipse data-j="pupN" rx="1.3" ry="3.3" fill="#120a02" /><circle cx="22" cy="-6.6" r=".9" fill="#fff" opacity=".85" /></g>
                <g data-j="shut" fill="none" stroke="#3a1c08" stroke-width="1.2" stroke-linecap="round"><path d="M14-5Q19.5-1 26-5" /><path d="M27-7Q31-4 35-7" /></g>
                <path d="M33-1L38-1L35.5 2.4Z" fill="#d7807f" />
                <path d="M35.5 2.4Q34 6 30 5.6M35.5 2.4Q37 5.5 39.6 4.6" fill="none" stroke="#6b3a1c" stroke-width=".8" stroke-linecap="round" />
                <path d="M31 3C38 0 46-2 51-3M31 4.5C39 4.5 46 6 51 8M30 5.6C37 8 43 11 48 14" fill="none" stroke="#fffaf0" stroke-width=".55" opacity=".85" />
              </g>
              <g className="ps-front"><g data-j="sn"><path d={UP_S} fill="url(#fur)" stroke="#7a3a10" stroke-opacity=".35" stroke-width=".8" /><g data-j="snL" transform="translate(0 20)"><path d={LO_S} fill="url(#sock)" stroke="#7a3a10" stroke-opacity=".3" stroke-width=".8" /><ellipse cx=".8" cy="20.4" rx="5.2" ry="3" fill="#f4e6cc" /></g></g></g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
