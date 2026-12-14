// Board building blocks (skill: mahmoud-board). Every block takes `at` = the frame it starts drawing.
// Blocks with `still` are already drawn at frame 0 (for a frame-0 payoff hook).
import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';

export const ease = Easing.bezier(0.65, 0, 0.35, 1);

const since = (f: number, at: number, still?: boolean) => (still ? 999 : f - at);

/** pops / slides in at a board position (centre) */
export const Pop: React.FC<{at: number; x: number; y: number; rot?: number; from?: 'up' | 'scale'; still?: boolean; out?: number; children: React.ReactNode}> = ({at, x, y, rot = 0, from = 'up', still, out, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = since(f, at, still);
  if (t < 0) return null;
  const sp = still ? 1 : spring({frame: t, fps, config: {damping: 14, stiffness: 140}});
  const tr = from === 'scale' ? `scale(${interpolate(sp, [0, 1], [2.2, 1])})` : `translateY(${interpolate(sp, [0, 1], [40, 0])}px)`;
  const fade = out !== undefined ? interpolate(f, [out, out + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) ${tr}`, opacity: Math.min(1, t / 8) * fade, direction: 'rtl', textAlign: 'center', whiteSpace: 'nowrap'}}>
      {children}
    </div>
  );
};

/** text that writes itself word by word; `hi` = the one orange word */
export const Write: React.FC<{at: number; x: number; y: number; text: string; size: number; color?: string; weight?: number; hi?: string; font?: string; ltr?: boolean; still?: boolean}> = ({at, x, y, text, size, color = C.paper, weight = 900, hi, font, ltr, still}) => {
  const f = useCurrentFrame();
  const t = since(f, at, still);
  if (t < 0) return null;
  const words = text.split(' ');
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', direction: ltr ? 'ltr' : 'rtl', whiteSpace: 'nowrap',
      fontFamily: font ?? F.ar, fontWeight: weight, fontSize: size, color, lineHeight: 1.15}}>
      {words.map((w, i) => {
        const o = interpolate(t - i * 4, [0, 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return <span key={i} style={{opacity: o, display: 'inline-block', transform: `translateY(${(1 - o) * 18}px)`, color: w === hi ? C.orange : undefined}}>{w}{i < words.length - 1 ? ' ' : ''}</span>;
      })}
    </div>
  );
};

/** curved arrow that draws itself */
export const Arrow: React.FC<{at: number; from: [number, number]; to: [number, number]; bend?: number; color?: string; width?: number; out?: number}> = ({at, from, to, bend = 120, color = C.mist, width = 7, out}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const p = ease(Math.min(1, t / 16));
  const [x1, y1] = from, [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const nx = -(y2 - y1), ny = x2 - x1, nl = Math.hypot(nx, ny) || 1;
  const cx = mx + (nx / nl) * bend, cy = my + (ny / nl) * bend;
  const L = Math.hypot(x2 - x1, y2 - y1) * 1.3;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const head = (a: number) => `${x2 - 34 * Math.cos(ang + a)},${y2 - 34 * Math.sin(ang + a)}`;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: out !== undefined ? interpolate(f, [out, out + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1}} width={1} height={1}>
      <path d={`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      {p > 0.95 && <polyline points={`${head(0.45)} ${x2},${y2} ${head(-0.45)}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

/** thick orange stamp, slammed in */
export const Stamp: React.FC<{at: number; x: number; y: number; text: string; size?: number; rot?: number; out?: number}> = ({at, x, y, text, size = 110, rot = -10, out}) => (
  <Pop at={at} x={x} y={y} rot={rot} from="scale" out={out}>
    <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: size, color: C.orange, border: `${Math.round(size / 11)}px solid ${C.orange}`, borderRadius: 24, padding: '0 40px', background: `${C.night}dd`}}>{text}</div>
  </Pop>
);

/** line that strikes through something, drawing left→right */
export const Strike: React.FC<{at: number; x: number; y: number; w: number; color?: string}> = ({at, x, y, w, color = C.orange}) => {
  const f = useCurrentFrame();
  const p = ease(Math.min(1, Math.max(0, (f - at) / 10)));
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x - w / 2, top: y - 5, width: w * p, height: 10, borderRadius: 5, background: color, transform: 'rotate(-6deg)', transformOrigin: 'left center'}} />;
};

/** the endless board surface */
export const BoardSurface: React.FC = () => (
  <div style={{position: 'absolute', inset: -4000, background: C.night,
    backgroundImage: 'radial-gradient(rgba(11,75,212,.30) 2px, transparent 2.4px)', backgroundSize: '22px 22px'}} />
);

/** camera: list of stops {at (frame the new content starts), x, y, s, move (frames)} → current x/y/scale */
export type Stop = {at: number; x: number; y: number; s?: number; move?: number};
export const camAt = (f: number, stops: Stop[]) => {
  let x = stops[0].x, y = stops[0].y, s = stops[0].s ?? 1;
  for (let i = 1; i < stops.length; i++) {
    const mv = stops[i].move ?? 20;
    const a = stops[i].at - mv;
    if (f < a) break;
    const p = ease(Math.min(1, (f - a) / mv));
    x = x + (stops[i].x - x) * p; y = y + (stops[i].y - y) * p; s = s + ((stops[i].s ?? 1) - s) * p;
  }
  return {x, y, s};
};
