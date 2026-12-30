import { useEffect, useState } from 'preact/hooks';
import { useMotion } from '../contexts/MotionContext';

// One room per page, in page order, on a zig-zag corridor down the left margin.
const ROOMS: [number, number, string][] = [
  [150, 70, 'Front Page'], [70, 190, 'Projects'], [220, 310, 'Experience'], [80, 440, 'Writings'],
  [215, 570, 'Gallery'], [85, 700, 'Sketchbook'], [150, 830, 'Contact'],
];
const RW = 84, RH = 52; // room size

/** Corridor from room i to room i+1: down, across, down. */
const hop = (i: number): [number, number][] => {
  const [x1, y1] = ROOMS[i], [x2, y2] = ROOMS[i + 1], ym = (y1 + y2) / 2;
  return [[x1, y1], [x1, ym], [x2, ym], [x2, y2]];
};
const corridor = ROOMS.slice(0, -1).flatMap((_, i) => hop(i)).map(p => p.join(',')).join(' ');
const inRoom = (x: number, y: number) => ROOMS.some(([rx, ry]) => Math.abs(x - rx) < RW / 2 + 2 && Math.abs(y - ry) < RH / 2 + 2);

/** Footprints along the corridors from room a to room b: alternate feet, each turned to face the way it walks. */
function walk(a: number, b: number) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  let pts: [number, number][] = [];
  for (let i = lo; i < hi; i++) pts.push(...hop(i));
  if (a > b) pts.reverse();
  const out: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (!len) continue;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    for (let s = 0; s < len; s += 15) {
      const side = out.length % 2 ? 1 : -1;
      const x = x1 + Math.cos(ang) * s - Math.sin(ang) * side * 4;
      const y = y1 + Math.sin(ang) * s + Math.cos(ang) * side * 4;
      if (!inRoom(x, y)) out.push({ x, y, r: (ang * 180) / Math.PI + 90 });
    }
  }
  return out;
}

// Trees for the grounds on the right, placed by a fixed formula so they never move.
const TREES = Array.from({ length: 46 }, (_, i) => {
  const a = i * 2.399, d = 20 + ((i * 37) % 100);
  return [150 + Math.cos(a) * d * 1.2, 700 + Math.sin(a) * d * 1.9, 3 + (i % 3)] as const;
});

/**
 * Decorative margins for wide screens: a hand-inked floor plan of the site (one room per page) on the left, the
 * grounds on the right. Turning a page sends footprints walking to the new room.
 */
export function MapBackdrop({ section }: { section: number }) {
  const { reduceMotion } = useMotion();
  const [trail, setTrail] = useState<{ key: number; steps: ReturnType<typeof walk> }>({ key: 0, steps: [] });
  const [last, setLast] = useState(section);

  useEffect(() => {
    if (section === last) return;
    if (!reduceMotion) setTrail(t => ({ key: t.key + 1, steps: walk(last, section) }));
    setLast(section);
  }, [section]);

  const delay = Math.min(110, 1300 / Math.max(1, trail.steps.length));
  return (
    <div className="map-bd" aria-hidden="true">
      <svg className="map-left" viewBox="0 0 300 900" preserveAspectRatio="xMidYMid meet">
        <polyline className="ln wall" points="20,30 280,20 290,260 270,520 285,880 150,895 15,880 30,600 10,300 20,30" />
        <polyline className="corr" points={corridor} />
        <polyline className="corr in" points={corridor} />
        <path className="ln dash" d="M70,190 C20,260 20,360 80,440 M220,310 C290,400 290,500 215,570 M85,700 C30,740 30,800 150,830" />
        {ROOMS.map(([x, y, name], i) => (
          <g key={name} className={i === section ? 'here' : ''}>
            <rect className="room" x={x - RW / 2} y={y - RH / 2} width={RW} height={RH} />
            <rect className="ln" x={x - RW / 2 + 4} y={y - RH / 2 + 4} width={RW - 8} height={RH - 8} />
            <text className="lbl" x={x} y={y + 4} text-anchor="middle">{name}</text>
            <g className="stairs">{[0, 1, 2, 3].map(k => <line key={k} x1={x + RW / 2 - 14} x2={x + RW / 2 - 6} y1={y + RH / 2 - 6 - k * 3} y2={y + RH / 2 - 6 - k * 3} />)}</g>
          </g>
        ))}
        {[[20, 30], [280, 20], [285, 880], [15, 880]].map(([x, y]) => (
          <g key={`${x}${y}`}><circle className="ln" cx={x} cy={y} r="13" /><circle className="ln" cx={x} cy={y} r="7" /></g>
        ))}
        <g key={trail.key} className="steps">
          {trail.steps.map((s, i) => (
            <g key={i} className="fp" style={{ animationDelay: `${i * delay}ms` }} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.r.toFixed(0)})`}>
              <ellipse cx="0" cy="-2.4" rx="2.1" ry="3.6" />
              <ellipse cx="0" cy="3.2" rx="1.6" ry="2" />
            </g>
          ))}
        </g>
      </svg>
      <svg className="map-right" viewBox="0 0 300 900" preserveAspectRatio="xMidYMid meet">
        {[78, 62, 46, 30, 14].map(r => <ellipse key={r} className="ln" cx="150" cy="200" rx={r * 1.8} ry={r * 1.1} />)}
        <path className="ln dash" d="M10,320 C90,300 120,380 200,360 S290,400 290,470" />
        {[[60, 560], [240, 90]].map(([x, y]) => (
          <g key={`${x}${y}`}>
            <circle className="ln" cx={x} cy={y} r="16" /><circle className="ln" cx={x} cy={y} r="9" />
            <circle className="ln dash" cx={x} cy={y} r="22" />
          </g>
        ))}
        {TREES.map(([x, y, r], i) => <circle key={i} className="ln dash" cx={x} cy={y} r={r} />)}
        <g className="compass" transform="translate(220 790)">
          <circle className="ln" r="34" /><circle className="ln" r="26" />
          <polygon className="needle" points="0,-34 5,0 0,34 -5,0" />
          <polygon className="ln" points="-34,0 0,-5 34,0 0,5" />
          <text className="lbl" y="-40" text-anchor="middle">N</text>
        </g>
      </svg>
    </div>
  );
}
