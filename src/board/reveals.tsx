import React from 'react';
import {Audio, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, Easing} from 'remotion';
import {C, F} from '../brand';

/**
 * Media reveals (Mahmoud, Dec 2026). The house set, used every episode:
 *  1. Bubble     (bubble.tsx)  — elastic pop + ring + dots. Lists, logos, surprises.
 *  2. PaperTear  — Vox paper collage: a torn paper scrap rips in, photo inside, 12 fps "boil".
 *  3. TapeSlap   — Johnny-Harris / scrapbook: photo slapped down by hand (stepped 12 fps), tape lands on a corner.
 *  4. ScanReveal — our own (Mahmoud.exe): orange scan line draws the image top→bottom with an RGB split, viewfinder corners.
 * All take: at, x, y (centre), w (width px), rot, src, sfx on/off, vol, out (frame to leave).
 */
type Base = {at: number; x: number; y: number; w: number; src: string; rot?: number; sfx?: boolean; vol?: number; out?: number; bw?: boolean; caption?: string};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** 12 fps stepping: hold every value for 2.5 frames (Vox graphics trick) */
const step12 = (t: number) => Math.floor(t / 2.5) * 2.5;

const Snd: React.FC<{at: number; s: string; vol?: number}> = ({at, s, vol = 0.7}) => (
  <Sequence from={at} layout="none"><Audio src={staticFile(`sfx/${s}.mp3`)} volume={vol} /></Sequence>
);

/** fade/shrink out, shared */
const outK = (f: number, out?: number) => (out === undefined ? 1 : interpolate(f - out, [0, 6], [1, 0], clamp));

/** jagged polygon around a w×h box (paper with torn edges), deterministic per seed */
const tornPoly = (seed: string, amp = 1.6, n = 18) => {
  const pts: string[] = [];
  const side = (fx: (k: number) => [number, number], s: string) => {
    for (let k = 0; k < n; k++) {
      const [px, py] = fx(k / n);
      const j = (random(seed + s + k) - 0.5) * amp;
      pts.push(`${(px + (s === 'l' || s === 'r' ? j : 0)).toFixed(2)}% ${(py + (s === 't' || s === 'b' ? j : 0)).toFixed(2)}%`);
    }
  };
  side((k) => [k * 100, 0], 't');
  side((k) => [100, k * 100], 'r');
  side((k) => [100 - k * 100, 100], 'b');
  side((k) => [0, 100 - k * 100], 'l');
  return `polygon(${pts.join(',')})`;
};

/** 2 · Vox paper tear */
export const PaperTear: React.FC<Base> = ({at, x, y, w, src, rot = -3, sfx = true, vol = 0.6, out, bw = true, caption}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  // rip progress, stepped at 12 fps for the hand-made feel
  const p = interpolate(step12(t), [0, 10], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  // the rip edge is jagged too: reveal polygon from the right (RTL feel) to the left
  const edge = 100 - p * 112;
  const jag = Array.from({length: 14}, (_, k) => `${(edge + (random(`e${src}${k}`) - 0.5) * 8).toFixed(1)}% ${((k / 13) * 100).toFixed(1)}%`);
  const reveal = `polygon(100% 0%, ${jag.join(',')}, 100% 100%)`;
  // boil: tiny stepped jitter forever (stop-motion life)
  const b = Math.floor(f / 4);
  const jx = (random(`bx${b}${src}`) - 0.5) * 2.4, jy = (random(`by${b}${src}`) - 0.5) * 2.4, jr = (random(`br${b}${src}`) - 0.5) * 0.6;
  const k = outK(f, out);
  return (
    <>
      {sfx && <Snd at={at} s="paper_rip" vol={vol} />}
      <div style={{position: 'absolute', left: x, top: y, width: w, opacity: k,
        transform: `translate(-50%, -50%) translate(${jx}px, ${jy}px) rotate(${rot + jr}deg) scale(${0.96 + 0.04 * p})`,
        filter: 'drop-shadow(0 16px 22px rgba(0,0,0,.45))'}}>
        <div style={{clipPath: p < 1 ? reveal : undefined}}>
          <div style={{background: '#F6F1E6', padding: w * 0.035, clipPath: tornPoly(src)}}>
            <Img src={staticFile(src)} style={{width: '100%', display: 'block', filter: bw ? 'grayscale(1) contrast(1.25)' : undefined}} />
            {caption && <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: w * 0.06, color: C.night, direction: 'rtl', textAlign: 'center', paddingTop: w * 0.02}}>{caption}</div>}
          </div>
        </div>
        {/* paper fibre along the rip while it moves */}
        {p < 1 && p > 0 && <div style={{position: 'absolute', top: '-2%', bottom: '-2%', left: `${edge - 1.5}%`, width: 14, background: '#fff',
          clipPath: 'polygon(30% 0,100% 6%,60% 14%,100% 24%,40% 33%,90% 45%,30% 56%,100% 67%,50% 78%,100% 88%,40% 100%,0 100%,0 0)', opacity: .95}} />}
      </div>
    </>
  );
};

/** 3 · slapped down by hand + tape */
export const TapeSlap: React.FC<Base & {tape?: 'tl' | 'tr' | 'both'}> = ({at, x, y, w, src, rot = 4, sfx = true, vol = 0.7, out, bw = false, caption, tape = 'both'}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const s = step12(t);
  const drop = interpolate(s, [0, 5, 7.5], [1.35, 0.97, 1], clamp);
  const lift = interpolate(s, [0, 5], [-90, 0], clamp);
  const r = interpolate(s, [0, 5], [rot - 9, rot], clamp);
  const shadow = interpolate(s, [0, 5], [60, 14], clamp);
  const landed = t >= 5;
  const shake = landed && t < 10 ? Math.sin(t * 3) * interpolate(t, [5, 10], [5, 0], clamp) : 0;
  const tapeOn = (k: number) => interpolate(t, [9 + k * 3, 11 + k * 3], [0, 1], clamp);
  const k = outK(f, out);
  const Tape: React.FC<{left: boolean; i: number}> = ({left, i}) => (
    <div style={{position: 'absolute', top: -w * 0.035, [left ? 'left' : 'right']: -w * 0.05, width: w * 0.26, height: w * 0.075,
      background: 'rgba(236,224,190,.82)', boxShadow: '0 2px 6px rgba(0,0,0,.18)', transform: `rotate(${left ? -32 : 32}deg) scale(${tapeOn(i)})`,
      clipPath: 'polygon(3% 0,97% 4%,100% 50%,96% 100%,2% 96%,0 50%)'}} />
  );
  return (
    <>
      {sfx && <Snd at={at + 5} s="paper_slap" vol={vol} />}
      {sfx && tape !== 'tr' && <Snd at={at + 9} s="tape" vol={vol * 0.6} />}
      {sfx && tape !== 'tl' && <Snd at={at + 12} s="tape" vol={vol * 0.6} />}
      <div style={{position: 'absolute', left: x, top: y + lift, width: w, opacity: k,
        transform: `translate(-50%, -50%) translate(${shake}px, ${shake * 0.6}px) rotate(${r}deg) scale(${drop})`,
        filter: `drop-shadow(0 ${shadow * 0.5}px ${shadow}px rgba(0,0,0,.5))`}}>
        <div style={{background: '#FBF8F2', padding: w * 0.03, paddingBottom: caption ? w * 0.03 : w * 0.03}}>
          <Img src={staticFile(src)} style={{width: '100%', display: 'block', filter: bw ? 'grayscale(1) contrast(1.2)' : undefined}} />
          {caption && <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: w * 0.065, color: C.night, direction: 'rtl', textAlign: 'center', paddingTop: w * 0.025}}>{caption}</div>}
        </div>
        {tape !== 'tr' && <Tape left i={0} />}
        {tape !== 'tl' && <Tape left={false} i={1} />}
      </div>
    </>
  );
};

/** 4 · our own: Mahmoud.exe scan */
export const ScanReveal: React.FC<Base & {h: number; label?: string}> = ({at, x, y, w, h, src, rot = 0, sfx = true, vol = 0.5, out, bw = false, caption, label}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const corners = interpolate(t, [0, 6], [1.25, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const cOp = interpolate(t, [0, 3], [0, 1], clamp);
  const p = interpolate(t, [4, 20], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const split = interpolate(t, [4, 20, 26], [10, 6, 0], clamp);
  const settle = interpolate(t, [20, 26], [0, 1], clamp);
  const k = outK(f, out);
  const cs = Math.min(w, h) * 0.14;
  const L = `6px solid ${C.orange}`;
  const corner = (top: boolean, left: boolean) => (
    <div style={{position: 'absolute', width: cs, height: cs, [top ? 'top' : 'bottom']: 0, [left ? 'left' : 'right']: 0,
      [top ? 'borderTop' : 'borderBottom']: L, [left ? 'borderLeft' : 'borderRight']: L}} />
  );
  const img = (extra: React.CSSProperties) => (
    <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
      filter: bw ? 'grayscale(1) contrast(1.2)' : undefined, ...extra}} />
  );
  return (
    <>
      {sfx && <Snd at={at + 3} s="scan" vol={vol} />}
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: k, transform: `translate(-50%, -50%) rotate(${rot}deg)`}}>
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 10, clipPath: `inset(0 0 ${(1 - p) * 100}% 0)`,
          boxShadow: `0 20px 50px rgba(0,0,0,${0.5 * settle})`}}>
          {/* RGB split while scanning, merges when done */}
          {split > 0.2 && img({transform: `translateX(${-split}px)`, mixBlendMode: 'screen', opacity: 0.55, filter: 'sepia(1) hue-rotate(-50deg) saturate(6)'})}
          {split > 0.2 && img({transform: `translateX(${split}px)`, mixBlendMode: 'screen', opacity: 0.55, filter: 'sepia(1) hue-rotate(160deg) saturate(6)'})}
          {img({opacity: 0.55 + 0.45 * settle})}
          {/* scanlines fade out */}
          <div style={{position: 'absolute', inset: 0, opacity: 0.35 * (1 - settle),
            background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.5) 0 2px, transparent 2px 5px)'}} />
        </div>
        {p > 0 && p < 1 && (
          <div style={{position: 'absolute', left: -12, right: -12, top: `${p * 100}%`, height: 6, background: C.orange,
            boxShadow: `0 0 24px 6px ${C.orange}`, transform: 'translateY(-50%)'}} />
        )}
        <div style={{position: 'absolute', inset: -18, opacity: cOp * (1 - 0.6 * settle), transform: `scale(${corners})`}}>
          {corner(true, true)}{corner(true, false)}{corner(false, true)}{corner(false, false)}
        </div>
        {label && (
          <div style={{position: 'absolute', top: -70, left: 0, fontFamily: F.en, fontWeight: 800, fontSize: 30, color: C.orange, direction: 'ltr',
            opacity: interpolate(t, [2, 6], [0, 1], clamp)}}>
            {label.slice(0, Math.floor(interpolate(t, [2, 16], [0, label.length], clamp)))}<span style={{opacity: Math.floor(f / 6) % 2}}>_</span>
          </div>
        )}
        {caption && (
          <div style={{position: 'absolute', bottom: -78, left: 0, right: 0, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 46, color: C.paper,
            direction: 'rtl', opacity: settle}}>{caption}</div>
        )}
      </div>
    </>
  );
};
