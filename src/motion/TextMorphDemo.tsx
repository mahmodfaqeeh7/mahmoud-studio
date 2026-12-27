// Ep7 ch.5 test: text and shapes are one material.
// box -> «ورقة» -> the paper itself; its «؟» -> hospital cross; paper -> closed door; cross -> stamp -> «ممنوع»; door -> «نفس الورقة».
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C} from '../brand';
import {fall, lerp, out, outBack, P, shape, squash} from './morph';
import {Body, pair, Pair, solid, wholePath, word} from './textMorph';
import {Grain, Ink, InkDefs} from './Material';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const rr = (w: number, h: number, r: number) => shape(`M ${-w / 2 + r},${-h} L ${w / 2 - r},${-h} Q ${w / 2},${-h} ${w / 2},${-h + r} L ${w / 2},${-r} Q ${w / 2},0 ${w / 2 - r},0 L ${-w / 2 + r},0 Q ${-w / 2},0 ${-w / 2},${-r} L ${-w / 2},${-h + r} Q ${-w / 2},${-h} ${-w / 2 + r},${-h} Z`);
const cross = (s: number) => shape(`M ${-s / 6},${-s} L ${s / 6},${-s} L ${s / 6},${-s * 2 / 3} L ${s / 2},${-s * 2 / 3} L ${s / 2},${-s / 3} L ${s / 6},${-s / 3} L ${s / 6},0 L ${-s / 6},0 L ${-s / 6},${-s / 3} L ${-s / 2},${-s / 3} L ${-s / 2},${-s * 2 / 3} L ${-s / 6},${-s * 2 / 3} Z`);
type Stop = {at: number; len: number; body: Body; x: number; y: number; rot?: number; fill: string; spread?: number};
type Actor = {stops: Stop[]; pairs: Pair[]};
const actor = (stops: Stop[]): Actor => ({stops, pairs: stops.slice(1).map((s, i) => pair(stops[i].body, s.body))});
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => `rgb(${hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], Math.min(1, Math.max(0, t))))).join(',')})`;
const place = (pts: P[], x: number, y: number, rot: number, sx: number, sy: number) => { const r = (rot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return 'M' + pts.map(([a, b]) => { const u = a * sx, v = b * sy; return `${(x + u * c - v * s).toFixed(1)},${(y + u * s + v * c).toFixed(1)}`; }).join('L') + 'Z'; };

const Act: React.FC<{a: Actor; sq?: number}> = ({a, sq = 0}) => {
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
const DOOR = '#2a52a8';
const A = actor([
  {at: 0, len: 1, body: solid(rr(760, 250, 26)), x: 960, y: 665, fill: C.orange},
  {at: 24, len: 15, body: word('ورقة', 430), x: 960, y: 650, fill: C.orange, spread: 9},
  {at: 76, len: 17, body: solid(rr(560, 720, 12)), x: 960, y: 900, rot: -2, fill: C.paper, spread: 6},
  {at: 134, len: 17, body: solid(rr(430, 780, 10)), x: 960, y: 930, fill: DOOR},
  {at: 214, len: 17, body: word('نفس الورقة', 300), x: 960, y: 620, fill: C.paper, spread: 12},
]);
const B = actor([
  {at: 92, len: 1, body: word('؟', 230), x: 960, y: 660, fill: C.orange},
  {at: 136, len: 14, body: solid(cross(150)), x: 960, y: 400, fill: C.paper, spread: 3},
  {at: 164, len: 11, body: solid(rr(700, 210, 20)), x: 960, y: 660, rot: -7, fill: C.orange},
  {at: 178, len: 14, body: word('ممنوع', 250), x: 960, y: 640, rot: -7, fill: C.orange, spread: 8},
  {at: 216, len: 15, body: solid(rr(560, 18, 9)), x: 960, y: 760, fill: C.orange, spread: 5},
]);
const line = (f: number, at: number, off: number) => interpolate(f, [at, at + 12, off, off + 8], [0, 1, 1, 0], {...cl, easing: out});
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const inX = interpolate(f, [0, 13], [1500, 0], {...cl, easing: out}), v = f < 13 ? inX - interpolate(f - 1, [0, 13], [1500, 0], {...cl, easing: out}) : 0;
  const z = interpolate(f, [0, 30, 76, 96, 134, 152, 214, 236, 300], [1.05, 1, 1.05, 1, 1.07, 1, 1.07, 1, 1.05], cl);
  const shake = f >= 172 && f < 186 ? Math.exp(-(f - 172) / 3) * Math.sin((f - 172) * 2.3) * 12 : 0;
  const q = interpolate(f, [92, 104], [0, 1], {...cl, easing: outBack});
  return (
    <AbsoluteFill style={{transform: `translateY(${shake}px) scale(${z})`}}>
      <svg width={1920} height={1080} style={{overflow: 'visible'}}>
        <InkDefs />
        <g transform={`translate(${inX} 0) translate(960 0) scale(${1 + Math.min(0.4, Math.abs(v) / 700)} 1) translate(-960 0)`}><Act a={A} sq={squash(f, 11, 0.12) * (f < 24 ? 1 : 0) + squash(f, 92, 0.05) * (f < 134 ? 1 : 0) + squash(f, 150, 0.04) * (f < 214 ? 1 : 0)} /></g>
        {/* the certificate's empty lines, then the door's panels */}
        {[0, 1, 2].map((i) => { const w = line(f, 90 + i * 4, 130); return w > 0 && <rect key={i} x={1180 - 440 * w} y={[258, 730, 790][i]} width={440 * w * [0.62, 1, 0.75][i]} height={i ? 10 : 22} rx={5} fill={i ? '#b9b5aa' : C.night} transform="rotate(-2 960 540)" />; })}
        {[0, 1].map((i) => { const w = line(f, 150 + i * 3, 208); return w > 0 && <rect key={i} x={960 - 165 * w + 0} y={i ? 560 : 200} width={330 * w} height={i ? 320 : 290} rx={8} fill="none" stroke="#1c3b80" strokeWidth={8} opacity={w} />; })}
        {line(f, 152, 208) > 0 && <circle cx={1130} cy={560} r={15 * line(f, 152, 208)} fill={C.paper} />}
        <g transform={f < 136 ? `translate(960 600) scale(${q}) translate(-960 -600)` : undefined}><Act a={B} sq={squash(f, 173, 0.16) * (f < 178 ? 1 : 0)} /></g>
      </svg>
    </AbsoluteFill>
  );
};
const S: React.FC<{at: number; src: string; v?: number}> = ({at, src, v = 0.6}) => <Sequence from={at}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
export const TextMorphDemo: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #14264f, ${C.night} 80%)`}}>
    <CameraMotionBlur shutterAngle={200} samples={10}><Stage /></CameraMotionBlur>
    <Grain />
    <S at={0} src="whoosh_soft" /><S at={24} src="pop" /><S at={30} src="pop_hi" v={0.4} /><S at={76} src="paper_rip" v={0.7} /><S at={92} src="pop_low" v={0.5} /><S at={134} src="whoosh_soft" /><S at={148} src="pop_low" /><S at={172} src="paper_slap" v={1} /><S at={180} src="pop" v={0.5} /><S at={214} src="whoosh_soft" v={0.8} /><S at={226} src="bubble" v={0.6} />
  </AbsoluteFill>
);
