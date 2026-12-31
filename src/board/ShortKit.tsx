// Shared parts of the January 2027 standalone Shorts (004, 005, 006): one full-screen drawing per Short that keeps changing, words land on the voice.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../brand';
import {Subtitles} from '../components/Subtitles';
import type {Manifest} from '../lib/manifest';
import {outBack} from '../motion/morph';
import {cl, go} from '../motion/page';
import {soloTimeline} from './Solo001';

const fr = (ms: number) => Math.round((ms / 1000) * 30);
const norm = (s: string) => s.replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}]/gu, '');
export const useShort = (m: Manifest) => {
  const {lines, totalFrames: END} = soloTimeline(m);
  const L = lines.map((l) => ({at: fr(l.startMs), end: fr(l.startMs + l.dur), dur: fr(l.dur)}));
  /** frame where the voice says this word in line i */
  const w = (i: number, word: string, n = 0) => { const alt = word.split('|').map(norm), h = lines[i].words.filter((x) => alt.includes(norm(x.text)));   // «89|تسعة»: as written or as spoken
    if (!h[n]) throw new Error(`«${word}» #${n} not in line ${i}: ${lines[i].words.map((x) => norm(x.text)).join(' ')}`); return fr(lines[i].startMs + h[n].startMs) - 3; };
  return {lines, L, w, END};
};
export const Snd: React.FC<{at: number; s: string; v?: number}> = ({at, s, v = 0.45}) => <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(`sfx/${s}.mp3`)} volume={v} /></Sequence>;
/** Arabic text centred on x,y that pops in at `at` (at < 0 = already there on frame 0) */
export const Txt: React.FC<{x?: number; y: number; at?: number; out?: number; t: React.ReactNode; s?: number; c?: string; bg?: string; r?: number; w?: number; en?: boolean; weight?: number}> = ({x = 500, y, at = -99, out = 1e6, t, s = 80, c = '#FBF6EA', bg, r = 0, w, en, weight = 900}) => {
  const f = useCurrentFrame(), e = go(f, at, 10, outBack), o = Math.min(1, go(f, at, 5)) * (1 - go(f, out, 7));
  return o <= 0 ? null : <div dir={en ? 'ltr' : 'rtl'} style={{position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * e}) rotate(${r}deg)`, opacity: o, fontFamily: en ? F.en : F.ar, fontWeight: weight, fontSize: s, lineHeight: 1.3, textAlign: 'center', color: c, background: bg, borderRadius: s * 0.22, padding: bg ? `0 ${s * 0.4}px ${s * 0.2}px` : 0}}>{t}</div>;
};
export const Strike: React.FC<{x1: number; x2: number; y: number; at: number; out?: number; c?: string}> = ({x1, x2, y, at, out = 1e6, c = '#FF5A3C'}) => { const f = useCurrentFrame(), e = go(f, at, 8); return e <= 0 ? null : <path d={`M ${x1},${y - 8} C ${(x1 * 2 + x2) / 3},${y + 14} ${(x1 + x2 * 2) / 3},${y - 16} ${x2},${y + 6}`} fill="none" stroke={c} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={`${e} 2`} opacity={1 - go(f, out, 7)} />; };
export const Vec: React.FC<{children: React.ReactNode; o?: number}> = ({children, o = 1}) => <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: o}}>{children}</svg>;
/** captions band, voice and music */
export const Base: React.FC<{m: Manifest; band: string; music: string; vol?: number}> = ({m, band, music, vol = 0.1}) => {
  const {lines, totalFrames: END} = soloTimeline(m);
  return <><AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 1200px, ${band} 1330px)`}} />
    {lines.map((l) => <Sequence key={l.line.id} from={fr(l.startMs)} durationInFrames={fr(l.dur) + 8} layout="none">{l.line.audio && <Audio src={staticFile(l.line.audio.file)} />}<div style={{position: 'absolute', top: 1300, left: 40, width: 920, height: 260}}><Subtitles words={l.words} vertical /></div></Sequence>)}
    <Audio src={staticFile(`music/${music}.mp3`)} volume={(x) => interpolate(x, [0, 10, END - 12, END], [0.02, vol, vol, 0.02], cl)} /></>;
};
export const HEAD = 'M -150,230 L -150,120 C -230,60 -240,-60 -190,-140 C -130,-235 60,-250 140,-160 C 185,-108 180,-60 176,-30 L 214,40 C 220,56 206,64 184,66 L 184,120 C 184,150 160,160 110,156 L 100,230 Z';
export const O = C.orange;
