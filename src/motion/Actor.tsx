// One thing on screen that keeps changing: box -> word -> object -> word. Give it stops; it does the rest
// (letters leave one after another, fly on a small arc, land with an overshoot; the cut-paper shadow grows in flight).
//   const A = actor([{at: 0, len: 1, body: solid(rr(760, 250, 26)), x: 960, y: 665, fill: C.orange},
//                    {at: 24, len: 15, body: word('ورقة', 430), x: 960, y: 650, fill: C.orange, spread: 9}]);
//   <svg><InkDefs /><Act a={A} sq={squash(f, 11, 0.12)} /></svg>
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {lerp, out, outBack, P, shape} from './morph';
import {Body, pair, Pair} from './textMorph';
import {Ink} from './Material';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** rounded rectangle standing on y=0, centred on x */
export const rr = (w: number, h: number, r: number) => shape(`M ${-w / 2 + r},${-h} L ${w / 2 - r},${-h} Q ${w / 2},${-h} ${w / 2},${-h + r} L ${w / 2},${-r} Q ${w / 2},0 ${w / 2 - r},0 L ${-w / 2 + r},0 Q ${-w / 2},0 ${-w / 2},${-r} L ${-w / 2},${-h + r} Q ${-w / 2},${-h} ${-w / 2 + r},${-h} Z`);
export type Stop = {at: number; len: number; body: Body; x: number; y: number; rot?: number; fill: string; spread?: number};
export type Actor = {stops: Stop[]; pairs: Pair[]};
/** list of stops -> an actor; morphs are computed once. word -> word must pass through a solid. */
export const actor = (stops: Stop[]): Actor => ({stops, pairs: stops.slice(1).map((s, i) => pair(stops[i].body, s.body))});
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => `rgb(${hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], Math.min(1, Math.max(0, t))))).join(',')})`;
const place = (pts: P[], x: number, y: number, rot: number, sx: number, sy: number) => { const r = (rot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return 'M' + pts.map(([a, b]) => { const u = a * sx, v = b * sy; return `${(x + u * c - v * s).toFixed(1)},${(y + u * s + v * c).toFixed(1)}`; }).join('L') + 'Z'; };

/** draws the actor at the current frame; `sq` = squash from morph.ts `squash()` at a landing */
export const Act: React.FC<{a: Actor; sq?: number}> = ({a, sq = 0}) => {
  const f = useCurrentFrame(); let k = 0; a.stops.forEach((s, i) => { if (f >= s.at) k = i; });
  const s = a.stops[k], p = a.stops[Math.max(0, k - 1)], spread = s.spread ?? 7;
  const t = k ? (f - s.at) / s.len : 1, done = k === 0 || f >= s.at + s.len + spread;
  if (f < a.stops[0].at) return null;
  const m = interpolate(t, [0, 1], [0, 1], {...cl, easing: out}), rot = lerp(p.rot ?? 0, s.rot ?? 0, m), sx = 1 + sq * 0.8, sy = 1 - sq;
  if (done) { const b = s.body.whole ? [s.body.whole] : s.body.pieces.map((q) => (q.hole ? [...q.pts].reverse() : q.pts)); return <Ink d={b.map((q) => place(q, s.x, s.y, rot, sx, sy)).join('')} fill={s.fill} />; }
  // every letter leaves a little later than the one before it, flies on an arc and lands with a small overshoot
  const d = a.pairs[k - 1].map(({a: A, b: B, order, hole}) => {
    const u = interpolate(f - s.at - order * spread, [0, s.len], [0, 1], cl), e = outBack(u), mv = out(u), arc = -Math.sin(Math.PI * Math.min(1, u * 1.1)) * 46 * (order * 0.8 + 0.4);
    const now = A.map((q, i) => [lerp(q[0], B[i][0], e), lerp(q[1], B[i][1], e)] as P);
    return place(hole ? now.reverse() : now, lerp(p.x, s.x, mv), lerp(p.y, s.y, mv) + arc, rot, sx, sy);
  }).join('');
  return <Ink d={d} fill={mix(p.fill, s.fill, t * 1.15)} lift={1 + Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 2.2} seam={1.6} />;
};
