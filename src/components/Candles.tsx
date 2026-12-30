// Decorative floating candles in the side margins (wide screens only, see "Candles" in style.css).
// [side, top %, nudge px, scale, bob seconds, delay seconds]
const CANDLES: [string, number, number, number, number, number][] = [
  ['l', 3, -10, 1, 7, 0], ['l', 33, 18, 0.8, 8.5, -2], ['l', 63, -4, 1.1, 6.5, -4], ['l', 90, 14, 0.85, 9, -1],
  ['r', 12, 8, 0.9, 8, -3], ['r', 43, -14, 1.1, 7, -5], ['r', 73, 12, 0.8, 9.5, -2],
];

export function Candles() {
  return (
    <div className="candles" aria-hidden="true">
      {CANDLES.map(([side, top, nudge, sc, bob, dl], i) => (
        <span key={i} className={`candle ${side}`} style={`--t:${top}%;--n:${nudge}px;--sc:${sc};--bob:${bob}s;--dl:${dl}s`}>
          <i className="halo" /><i className="flame" /><i className="wick" /><i className="wax" />
        </span>
      ))}
    </div>
  );
}
