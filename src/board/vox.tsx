// "Vox-style" real media for the board (skill: mahmoud-board): photos and screenshots as paper cut-outs —
// white border, slight tilt, hard shadow, film grain, optional B&W, a marker highlight and a hand-drawn circle that draw themselves.
import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../brand';
import {ease} from './kit';

const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.55'/></svg>")`;

/** A photo / screenshot dropped onto the board like a printed cut-out. */
export const VoxPhoto: React.FC<{
  at: number; x: number; y: number; src: string; w: number; rot?: number;
  bw?: boolean; from?: 'drop' | 'slide-left' | 'slide-right'; credit?: string; zoom?: boolean; out?: number;
  children?: React.ReactNode;   // overlays in photo coordinates (Highlight, Circle)
}> = ({at, x, y, src, w, rot = -2, bw, from = 'drop', credit, zoom = true, out, children}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f - at;
  if (t < 0) return null;
  const sp = spring({frame: t, fps, config: {damping: 15, stiffness: 120}});
  const dx = from === 'slide-left' ? (1 - sp) * -900 : from === 'slide-right' ? (1 - sp) * 900 : 0;
  const s = from === 'drop' ? interpolate(sp, [0, 1], [1.35, 1]) : 1;
  const r = rot + (from === 'drop' ? (1 - sp) * 6 : 0);
  const push = zoom ? 1 + Math.min(t, 300) * 0.0004 : 1;          // slow Ken Burns inside the frame
  const fade = out !== undefined ? interpolate(f, [out, out + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translateX(${dx}px) rotate(${r}deg) scale(${s})`, opacity: Math.min(1, t / 6) * fade}}>
      <div style={{background: '#fbf8f2', padding: 14, boxShadow: `14px 18px 0 ${C.night}cc, 0 30px 60px rgba(0,0,0,.45)`, position: 'relative'}}>
        <div style={{width: w, overflow: 'hidden', position: 'relative'}}>
          <Img src={staticFile(src)} style={{width: w, display: 'block', transform: `scale(${push})`, transformOrigin: '50% 40%',
            filter: bw ? 'grayscale(1) contrast(1.15) brightness(1.02)' : 'contrast(1.05) saturate(.9)'}} />
          <div style={{position: 'absolute', inset: 0, backgroundImage: grain, mixBlendMode: 'overlay', opacity: 0.5, pointerEvents: 'none'}} />
          {children}
        </div>
        {credit && <div style={{position: 'absolute', right: 18, bottom: -34, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 18, color: C.mist, direction: 'ltr'}}>{credit}</div>}
      </div>
    </div>
  );
};

/** Marker highlight that sweeps over a line of a screenshot (box in photo pixels). */
export const Highlight: React.FC<{at: number; x: number; y: number; w: number; h: number; color?: string}> = ({at, x, y, w, h, color = C.orange}) => {
  const p = ease(Math.min(1, Math.max(0, (useCurrentFrame() - at) / 12)));
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left: x, top: y, width: w * p, height: h, background: color, opacity: 0.38, mixBlendMode: 'multiply', borderRadius: 4}} />;
};

/** Hand-drawn circle that draws itself around something (box in photo pixels). */
export const Circle: React.FC<{at: number; x: number; y: number; w: number; h: number; color?: string}> = ({at, x, y, w, h, color = C.orange}) => {
  const p = ease(Math.min(1, Math.max(0, (useCurrentFrame() - at) / 16)));
  if (p <= 0) return null;
  const rx = w / 2, ry = h / 2, cx = x + rx, cy = y + ry;
  const d = `M${cx + rx},${cy} C${cx + rx},${cy - ry * 1.1} ${cx - rx * 1.05},${cy - ry * 1.05} ${cx - rx},${cy + ry * 0.1} C${cx - rx * 0.95},${cy + ry * 1.15} ${cx + rx * 1.1},${cy + ry * 1.05} ${cx + rx * 1.02},${cy - ry * 0.25}`;
  const L = Math.PI * (rx + ry) * 1.15;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}} width={1} height={1}>
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
    </svg>
  );
};

/** A logo on a Paper tile (black logos stay readable on the night board). */
export const LogoTile: React.FC<{at: number; x: number; y: number; src: string; size?: number; rot?: number}> = ({at, x, y, src, size = 170, rot = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f - at;
  if (t < 0) return null;
  const sp = spring({frame: t, fps, config: {damping: 12, stiffness: 160}});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${interpolate(sp, [0, 1], [0.4, 1])})`, opacity: Math.min(1, t / 5)}}>
      <div style={{width: size, height: size, borderRadius: size * 0.2, background: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `8px 10px 0 ${C.night}aa`}}>
        <Img src={staticFile(src)} style={{maxWidth: size * 0.74, maxHeight: size * 0.74}} />
      </div>
    </div>
  );
};
