// Text <-> shape morphs. A word is a set of pieces (letters, dots); any shape is cut into the same number of strips,
// so a box can break into letters and letters can fold into an object. Holes open from a point.
import db from './words.json';
import {lerp, P, shape} from './morph';

type Piece = {pts: P[]; hole: boolean; cx: number; w: number};
export type Body = {pieces: Piece[]; whole?: P[]};
const N = 260;
const bbox = (p: P[]) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const resample = (p: P[]): P[] => {
  const L = [0]; p.forEach((q, i) => { const n = p[(i + 1) % p.length]; L.push(L[i] + Math.hypot(n[0] - q[0], n[1] - q[1])); });
  const T = L[p.length] || 1; let k = 0;
  const o = Array.from({length: N}, (_, i) => { const d = (T * i) / N; while (k < p.length - 1 && L[k + 1] < d) k++; const a = p[k], b = p[(k + 1) % p.length], t = (d - L[k]) / (L[k + 1] - L[k] || 1); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)] as P; });
  return o.reduce((s, [x, y], i) => { const [u, v] = o[(i + 1) % N]; return s + x * v - u * y; }, 0) < 0 ? o.reverse() : o;
};
/** keep the part of a polygon between x0 and x1 */
const strip = (p: P[], x0: number, x1: number): P[] => {
  const cut = (q: P[], x: number, keep: (v: number) => boolean) => q.flatMap((a, i) => { const b = q[(i + 1) % q.length], ia = keep(a[0]), ib = keep(b[0]); const m = (): P => [x, lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]))]; return ia ? (ib ? [a] : [a, m()]) : ib ? [m()] : []; });
  return cut(cut(p, x0, (v) => v >= x0), x1, (v) => v <= x1);
};
/** a word from words.json (tools/word_outlines.py), `size` px, standing on y=0, centred on x */
export const word = (t: keyof typeof db, size: number): Body => {
  const pieces = db[t].c.map(([d, hole]) => { const pts = shape(d as string).map(([x, y]) => [(x * size) / 1000, (y * size) / 1000] as P); const [a, , b] = bbox(pts); return {pts, hole: hole as boolean, cx: (a + b) / 2, w: b - a}; });
  return {pieces: pieces.sort((a, b) => b.cx - a.cx)};   // right to left, the reading order
};
export const wordWidth = (t: keyof typeof db, size: number) => (db[t].w * size) / 1000;
export const solid = (pts: P[]): Body => ({pieces: [], whole: pts});

const align = (a: P[], b: P[]): P[] => {
  let best = 0, m = Infinity; const [ax, ay, aX, aY] = bbox(a), [bx, by, bX, bY] = bbox(b);
  const u = (p: P, x: number, y: number, X: number, Y: number) => [(p[0] - x) / (X - x || 1), (p[1] - y) / (Y - y || 1)];
  for (let o = 0; o < N; o += 2) { let s = 0; for (let i = 0; i < N; i += 5) { const p = u(a[i], ax, ay, aX, aY), q = u(b[(i + o) % N], bx, by, bX, bY); s += (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; } if (s < m) { m = s; best = o; } }
  return b.map((_, i) => b[(i + best) % N]);
};
/** cut a solid into strips that match the pieces of a word, right to left */
const slice = (s: P[], like: Piece[]): Piece[] => {
  const [x0, , x1] = bbox(s); const solids = like.filter((p) => !p.hole), tot = solids.reduce((a, p) => a + Math.max(p.w, 1) ** 0.75, 0); let x = x1; const cut = new Map<Piece, Piece>();
  for (const p of solids) { const w = ((x1 - x0) * Math.max(p.w, 1) ** 0.75) / tot; const q = strip(s, x - w, x); cut.set(p, {pts: resample(q.length > 2 ? q : [[x, 0], [x - w, 0], [x, -1]]), hole: false, cx: x - w / 2, w}); x -= w; }
  return like.map((p) => { if (cut.has(p)) return cut.get(p)!; const host = solids.reduce((a, b) => (Math.abs(b.cx - p.cx) < Math.abs(a.cx - p.cx) ? b : a)); const c = cut.get(host)!; const [a, b, d, e] = bbox(c.pts); return {pts: p.pts.map(() => [(a + d) / 2, (b + e) / 2] as P), hole: true, cx: c.cx, w: 0}; });
};
export type Pair = {a: P[]; b: P[]; order: number; hole?: boolean}[];
/** precompute a morph between two bodies (word/solid in any combination except word -> word: go through a solid) */
export const pair = (A: Body, B: Body): Pair => {
  if (A.whole && B.whole) { const a = resample(A.whole); return [{a, b: align(a, resample(B.whole)), order: 0}]; }
  const text = (A.whole ? B : A).pieces, cut = slice((A.whole ?? B.whole)!, text), n = Math.max(1, text.length - 1);
  return text.map((p, i) => { const t = resample(p.pts), s = p.hole ? cut[i].pts : cut[i].pts; const [a, b] = A.whole ? [s, t] : [t, s]; return {a, b: p.hole ? b : align(a, b), order: i / n, hole: p.hole}; });
};
export const wholePath = (B: Body, dx = 0, dy = 0) => (B.whole ? [B.whole] : B.pieces.map((p) => p.pts)).map((p) => 'M' + p.map(([x, y]) => `${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`).join('L') + 'Z').join('');
