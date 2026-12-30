// The notebook page and its pen: shared by every Ep9 scene.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, F} from '../brand';
import {out, outBack} from './morph';
import {Kinetic, useKinetic} from './Kinetic';

export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const go = (f: number, at: number, len = 14, e: (t: number) => number = out) => interpolate(f, [at, at + len], [0, 1], {...cl, easing: e});
export const r01 = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
export const DIR = 'episodes/episode-009-empty-page/visuals';
export const PAGE = '#F1E7D0', INK = '#13224A', RULE = '#B5C6DE', PALE = '#C9BFA8', DEEP = '#C75A00';
export const Sfx: React.FC<{at: number; src: string; v?: number}> = ({at, src, v = 0.4}) => <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;

// ---------- the page ----------
/** ruled paper that scrolls with the camera (cx, cy = camera position) */
export const Paper: React.FC<{cx?: number; cy?: number; margin?: boolean}> = ({cx = 0, cy = 0, margin = true}) => (
  <AbsoluteFill style={{background: PAGE, overflow: 'hidden'}}>
    <AbsoluteFill style={{backgroundImage: `linear-gradient(${RULE} 3px, transparent 3px)`, backgroundSize: '100% 64px', backgroundPosition: `0 ${30 - cy}px`, opacity: 0.75}} />
    {margin && <div style={{position: 'absolute', top: 0, bottom: 0, left: 1800 - cx, width: 5, background: '#E07A5A', opacity: 0.65}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(255,250,236,.55), transparent 55%, rgba(96,62,20,.30) 112%)'}} />
  </AbsoluteFill>
);
/** motion blur only while the camera really moves: 8 times cheaper everywhere else */
export const Blur: React.FC<{on: boolean; children: React.ReactNode}> = ({on, children}) => (on ? <CameraMotionBlur shutterAngle={200} samples={7}>{children}</CameraMotionBlur> : <AbsoluteFill>{children}</AbsoluteFill>);
export const Say: React.FC<{text: string; x?: number; y: number; w?: number; size?: number; hi?: string; from?: number; wait?: number; color?: string; align?: 'center' | 'right'}> = ({text, x = 960, y, w = 1600, size = 88, hi, from = 6, wait = 90, color = INK, align = 'center'}) => {
  const kin = useKinetic([text], from, wait);
  return <div dir="rtl" style={{position: 'absolute', left: x, top: y, width: w, transform: 'translate(-50%,-50%)', textAlign: align, fontFamily: F.ar, fontWeight: 900, fontSize: size, lineHeight: 1.36, color}}><Kinetic text={text} at={kin?.[0]} hi={hi} box={{lineHeight: 1.15, padding: `0 ${size * 0.2}px ${size * 0.14}px`, borderRadius: 14, boxShadow: `0 ${size * 0.09}px 0 ${DEEP}`}} /></div>;
};
/** plain label inside an svg (numbers and short tags) */
export const T: React.FC<{x: number; y: number; s: number; children: React.ReactNode; fill?: string; en?: boolean; o?: number; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, s, children, fill = INK, en, o = 1, anchor = 'middle'}) => <text x={x} y={y} fontSize={s} fontFamily={en ? F.en : F.ar} fontWeight={en ? 800 : 900} fill={fill} opacity={o} textAnchor={anchor} direction={en ? 'ltr' : 'rtl'}>{children}</text>;
/** a pen stroke that draws itself, with a softer second pass so it looks hand made */
export const Pen: React.FC<{d: string; e: number; c?: string; w?: number; o?: number}> = ({d, e, c = INK, w = 8, o = 1}) => (e <= 0 ? null : <g opacity={o} fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round"><path d={d} strokeWidth={w} pathLength={1} strokeDasharray={`${e} 2`} /><path d={d} strokeWidth={w * 0.45} opacity={0.45} transform="translate(3 4)" pathLength={1} strokeDasharray={`${e} 2`} /></g>);
export const loop = (x: number, y: number, rx: number, ry: number) => `M ${x + rx * 0.25},${y - ry * 1.02} C ${x - rx * 1.05},${y - ry * 1.12} ${x - rx * 1.18},${y + ry * 0.92} ${x - rx * 0.05},${y + ry} C ${x + rx * 1.12},${y + ry * 1.06} ${x + rx * 1.16},${y - ry * 0.72} ${x + rx * 0.1},${y - ry * 1.1}`;
export const BODY = 'M -24,0 L -28,-44 C -30,-66 -16,-72 0,-72 C 16,-72 30,-66 28,-44 L 24,0 Z';
export const Person: React.FC<{x: number; y: number; s?: number; fill: string; o?: number; ghost?: number}> = ({x, y, s = 1, fill, o = 1, ghost = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {ghost > 0 && <g fill="none" stroke={PALE} strokeWidth={4} strokeDasharray="8 7" opacity={ghost}><circle cx={0} cy={-93} r={16} /><path d={BODY} /></g>}
    {ghost < 1 && <g fill={fill} opacity={1 - ghost} transform={`translate(0 ${ghost * -34})`}><circle cx={0} cy={-93} r={17} /><path d={BODY} /></g>}
  </g>
);
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

