// Mahmoud's five motion rules (Dec 27 2026) as helpers:
// 1 speed: launch fast, brake softly (ease out)   2 motion blur on fast moves (wrap in <Blur>)
// 3 overlap: the next move starts before the last one stops   4 weight: stretch in flight, squash on landing
// 5 continuity: nothing disappears, every shape turns into the next one
import {getLength, getPointAtLength} from '@remotion/paths';
import {Easing} from 'remotion';

export type P = [number, number];
const N = 260;
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const outBack = Easing.bezier(0.2, 1.35, 0.35, 1);
export const fall = Easing.bezier(0.55, 0, 0.95, 0.55);
const cl = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** outline -> N evenly spaced points, always clockwise */
export const shape = (d: string): P[] => {
  const L = getLength(d);
  const p = Array.from({length: N}, (_, i) => { const q = getPointAtLength(d, (L * i) / N)!; return [q.x, q.y] as P; });
  const area = p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % N]; return s + x * v - u * y; }, 0);
  return area < 0 ? p.reverse() : p;
};
/** start point of b that makes the morph from a travel the shortest way (no twisting) */
const align = (a: P[], b: P[]): P[] => {
  let best = 0, m = Infinity;
  for (let o = 0; o < N; o += 2) { let s = 0; for (let i = 0; i < N; i += 5) { const q = b[(i + o) % N]; s += (a[i][0] - q[0]) ** 2 + (a[i][1] - q[1]) ** 2; } if (s < m) { m = s; best = o; } }
  return b.map((_, i) => b[(i + best) % N]);
};
export type Key = {at: number; len: number; pts: P[]; x: number; y: number; s?: number; rot?: number; fill: string; ease?: (t: number) => number; moveEase?: (t: number) => number};
export const chain = (keys: Key[]): Key[] => { const o = [keys[0]]; for (const k of keys.slice(1)) o.push({...k, pts: align(o[o.length - 1].pts, k.pts)}); return o; };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** Every key is blended over whatever is on screen at that moment, so moves can overlap freely. Position leads the shape by 2 frames. */
export const at = (keys: Key[], f: number) => {
  let {pts, x, y, s = 1, rot = 0} = keys[0]; let c = hex(keys[0].fill);
  for (const k of keys.slice(1)) {
    const t = cl((f - k.at) / k.len); const tm = cl((f - k.at + 2) / k.len); if (tm <= 0) continue;
    const e = (k.ease ?? outBack)(t), m = (k.moveEase ?? out)(tm), h = hex(k.fill);
    pts = pts.map((p, i) => [lerp(p[0], k.pts[i][0], e), lerp(p[1], k.pts[i][1], e)] as P);
    x = lerp(x, k.x, m); y = lerp(y, k.y, m); s = lerp(s, k.s ?? 1, e); rot = lerp(rot, k.rot ?? 0, m); c = c.map((v, i) => lerp(v, h[i], cl(e)));
  }
  return {pts, x, y, s, rot, fill: `rgb(${c.map(Math.round).join(',')})`};
};
/** squash pulse after a landing: 1 -> squashed -> small rebound -> 1 */
export const squash = (f: number, hit: number, k = 0.3) => (f < hit ? 0 : k * Math.exp(-(f - hit) / 4.5) * Math.cos((f - hit) / 2.6));
export const toPath = (pts: P[]) => 'M' + pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join('L') + 'Z';
/** shape on screen: scale, rotation, stretch along its own velocity, squash against the floor point (sy about y=0) */
export const draw = (keys: Key[], f: number, sq = 0) => {
  const a = at(keys, f), b = at(keys, f - 1), vx = a.x - b.x, vy = a.y - b.y, v = Math.hypot(vx, vy), k = Math.min(0.45, v / 240), th = Math.atan2(vy, vx);
  const r = (a.rot * Math.PI) / 180, cr = Math.cos(r), sr = Math.sin(r), ct = Math.cos(th), st = Math.sin(th);
  const d = toPath(a.pts.map(([px, py]) => {
    let x = px * a.s * (1 + sq * 0.8), y = py * a.s * (1 - sq); [x, y] = [x * cr - y * sr, x * sr + y * cr];
    const u = (x * ct + y * st) * (1 + k), w = (-x * st + y * ct) * (1 - k * 0.45); return [a.x + u * ct - w * st, a.y + u * st + w * ct] as P;
  }));
  return {...a, d};
};
