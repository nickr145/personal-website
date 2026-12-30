import { useEffect, useRef } from 'preact/hooks';

// ── Tweak here ───────────────────────────────────────────────────────────────
const GAP_S: [number, number] = [45, 120];       // seconds of quiet between visits
const SPEED: [number, number] = [650, 1100];     // px/s of each burst (higher = faster)
const HOLD_S: [number, number] = [0.25, 0.7];    // how long it hovers and jitters between bursts
const STOPS: [number, number] = [3, 5];          // darting stops per visit
const DODGE_PX = 100;                            // cursor this close and it bolts
const TRAIL = 8;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const range = ([a, b]: [number, number]) => rand(a, b);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Stop = { x: number; y: number; hold: number; speed: number };

/** A rare Golden Snitch that streaks across the viewport. Decorative: never blocks clicks, sits still when motion is reduced. */
export function Snitch() {
  const layer = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const wl = useRef<SVGGElement>(null);
  const wr = useRef<SVGGElement>(null);

  useEffect(() => {
    const L = layer.current!, el = body.current!, sv = svg.current!, wingL = wl.current!, wingR = wr.current!;
    const dots = Array.from(L.querySelectorAll<HTMLElement>('.snitch-dot'));
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mouse = { x: -999, y: -999, seen: false };

    let timer = 0, raf = 0, last = 0;
    let x = 0, y = 0, px = 0, py = 0, tilt = 0, speed = 0, dodgeAt = 0, dodges = 0;
    let route: Stop[] = [];
    let seg = { fx: 0, fy: 0, tx: 0, ty: 0, dur: 1, t: 0, amp: 0, hold: 0 };
    let holdT = -1, hx = 0, hy = 0;
    const hist: [number, number][] = [];

    const edge = () => {
      const W = innerWidth, H = innerHeight, m = 50, e = Math.floor(Math.random() * 4);
      return e === 0 ? { x: rand(0, W), y: -m } : e === 1 ? { x: W + m, y: rand(0, H) } : e === 2 ? { x: rand(0, W), y: H + m } : { x: -m, y: rand(0, H) };
    };

    const startSeg = (s: Stop) => {
      const dist = Math.hypot(s.x - x, s.y - y);
      seg = { fx: x, fy: y, tx: s.x, ty: s.y, dur: Math.max(0.25, dist / s.speed), t: 0, amp: rand(-1, 1) * Math.min(dist * 0.15, 70), hold: s.hold };
      holdT = -1;
    };

    const schedule = () => { timer = window.setTimeout(launch, range(GAP_S) * 1000); };

    const hide = () => { cancelAnimationFrame(raf); el.style.display = 'none'; dots.forEach(d => (d.style.opacity = '0')); hist.length = 0; schedule(); };

    function launch() {
      if (calm.matches || document.hidden) return schedule();
      const W = innerWidth, H = innerHeight, pad = 60, s = edge();
      x = px = s.x; y = py = s.y; dodges = 0; tilt = 0;
      route = Array.from({ length: Math.round(range(STOPS)) }, () => ({ x: rand(pad, W - pad), y: rand(pad, H - pad), hold: Math.random() < 0.65 ? range(HOLD_S) : 0, speed: range(SPEED) }));
      route.push({ ...edge(), hold: 0, speed: range(SPEED) });
      startSeg(route.shift()!);
      el.style.display = 'grid';
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function frame(t: number) {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      px = x; py = y;

      // Dodge: a mouse pointer too close and it bolts the other way (a few times per visit).
      const near = mouse.seen && Math.hypot(mouse.x - x, mouse.y - y) < DODGE_PX;
      if (near && route.length > 0 && t > dodgeAt && dodges < 5 && x > 0 && x < innerWidth && y > 0 && y < innerHeight) {
        const a = Math.atan2(y - mouse.y, x - mouse.x) + rand(-0.6, 0.6), d = rand(220, 380);
        dodges++; dodgeAt = t + 450;
        startSeg({ x: clamp(x + Math.cos(a) * d, 30, innerWidth - 30), y: clamp(y + Math.sin(a) * d, 30, innerHeight - 30), hold: 0, speed: 1500 });
      }

      if (holdT >= 0) {
        holdT += dt;
        x = hx + Math.sin(t * 0.031) * 2.5 + Math.sin(t * 0.077) * 1.5;
        y = hy + Math.sin(t * 0.043 + 1) * 2.5 + Math.sin(t * 0.091) * 1.5;
        if (holdT >= seg.hold) startSeg(route.shift()!);
      } else {
        seg.t += dt / seg.dur;
        const k = Math.min(1, seg.t), e = inOutCubic(k);
        const dx = seg.tx - seg.fx, dy = seg.ty - seg.fy, d = Math.hypot(dx, dy) || 1;
        const w = Math.sin(e * Math.PI) * seg.amp + Math.sin(t * 0.012) * 4 * Math.sin(k * Math.PI); // arc plus a little wobble
        x = seg.fx + dx * e - (dy / d) * w;
        y = seg.fy + dy * e + (dx / d) * w;
        if (k >= 1) {
          if (!route.length) return hide();
          if (seg.hold > 0) { holdT = 0; hx = x; hy = y; } else startSeg(route.shift()!);
        }
      }

      const vx = (x - px) / (dt || 1);
      speed = Math.hypot(vx, (y - py) / (dt || 1));
      tilt += (clamp(vx * 0.025, -35, 35) - tilt) * Math.min(1, dt * 12);
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
      sv.style.transform = `rotate(${tilt}deg)`;
      const flap = Math.sin(t * 0.06) * 30 + 12;
      wingL.setAttribute('transform', `rotate(${flap} 13 11)`);
      wingR.setAttribute('transform', `rotate(${-flap} 21 11)`);

      hist.unshift([x, y]);
      if (hist.length > TRAIL * 2) hist.pop();
      const glow = clamp(speed / 600, 0, 1);
      dots.forEach((d, i) => {
        const h = hist[i * 2] ?? hist[hist.length - 1];
        d.style.transform = `translate3d(${h[0]}px,${h[1]}px,0) scale(${1 - i / TRAIL})`;
        d.style.opacity = String(glow * 0.6 * (1 - i / TRAIL));
      });
      raf = requestAnimationFrame(frame);
    }

    const pop = () => {
      const bx = x, by = y;
      for (let i = 0; i < 12; i++) {
        const s = document.createElement('span');
        s.className = 'snitch-spark';
        s.style.left = bx + 'px'; s.style.top = by + 'px';
        const a = rand(0, Math.PI * 2), r = rand(24, 60);
        L.appendChild(s);
        s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(0)`, opacity: 0 }],
          { duration: rand(500, 850), easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => s.remove();
      }
      const p = document.createElement('span');
      p.className = 'snitch-pts'; p.textContent = '150 points!';
      p.style.left = clamp(bx, 60, innerWidth - 60) + 'px'; p.style.top = by - 14 + 'px';
      L.appendChild(p);
      p.animate([{ transform: 'translate(-50%,0)', opacity: 0 }, { transform: 'translate(-50%,-14px)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%,-44px)', opacity: 0 }],
        { duration: 1500, easing: 'ease-out' }).onfinish = () => p.remove();
      hide();
    };

    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true; } };
    window.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerdown', pop);
    schedule();
    return () => {
      clearTimeout(timer); cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', pop);
    };
  }, []);

  return (
    <div ref={layer} className="snitch-layer" aria-hidden="true">
      {Array.from({ length: TRAIL }, (_, i) => <span key={i} className="snitch-dot" />)}
      <div ref={body} className="snitch">
        <svg ref={svg} viewBox="0 0 34 22" width="34" height="22" focusable="false">
          <defs>
            <radialGradient id="snitch-ball" cx="38%" cy="32%" r="70%">
              <stop offset="0" stop-color="#fff4b8" /><stop offset="0.45" stop-color="#e3a91d" /><stop offset="1" stop-color="#8a5d00" />
            </radialGradient>
          </defs>
          <g ref={wl}>
            <path d="M13 11C10 4 4 1 0 3C3 7 8 10 13 12Z" fill="#f6e7ad" stroke="#b8860b" stroke-width="0.6" opacity="0.9" />
            <path d="M13 11C9 8 4 8 1 9C5 12 9 13 13 12Z" fill="#fff6d2" stroke="#b8860b" stroke-width="0.5" opacity="0.8" />
          </g>
          <g ref={wr}>
            <path d="M21 11C24 4 30 1 34 3C31 7 26 10 21 12Z" fill="#f6e7ad" stroke="#b8860b" stroke-width="0.6" opacity="0.9" />
            <path d="M21 11C25 8 30 8 33 9C29 12 25 13 21 12Z" fill="#fff6d2" stroke="#b8860b" stroke-width="0.5" opacity="0.8" />
          </g>
          <circle cx="17" cy="11" r="5" fill="url(#snitch-ball)" />
        </svg>
      </div>
    </div>
  );
}
