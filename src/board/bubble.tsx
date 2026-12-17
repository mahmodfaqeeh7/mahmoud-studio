import React from 'react';
import {Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, Easing} from 'remotion';
import {C} from '../brand';

/**
 * "Bubble" reveal (Mahmoud, Dec 2026): things appear suddenly with an elastic overshoot,
 * a ring burst and a few flying dots, synced to a pop sound. Works alone or inside a board run.
 * Sounds in public/sfx (generated locally, free): pop, pop_hi, pop_low, bubble, whoosh_soft, click.
 */
export type Sfx = 'pop' | 'pop_hi' | 'pop_low' | 'bubble' | 'whoosh_soft' | 'click' | null;

const ease = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Bubble: React.FC<{
  at: number; x: number; y: number; w: number; // centre + width of the thing (px) – ring size follows w
  rot?: number; out?: number; sfx?: Sfx; vol?: number; ring?: boolean; dots?: boolean; color?: string;
  children: React.ReactNode;
}> = ({at, x, y, w, rot = 0, out, sfx = 'pop', vol = 0.7, ring = true, dots = true, color = C.orange, children}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  // elastic in: 0 → 1.22 → .92 → 1.03 → 1, with a little squash
  const s = interpolate(t, [0, 4, 8, 12, 16], [0, 1.22, 0.92, 1.03, 1], ease);
  const sq = interpolate(t, [0, 4, 8, 12], [0, 0.08, -0.05, 0], ease);
  const wig = interpolate(t, [0, 5, 10, 15], [-8, 4, -1.5, 0], ease);
  // pop out
  const o = out !== undefined ? f - out : -1;
  const so = o < 0 ? 1 : interpolate(o, [0, 3, 7], [1, 1.14, 0], ease);
  const sc = s * so;
  const ringP = interpolate(t, [1, 14], [0, 1], {...ease, easing: Easing.out(Easing.cubic)});
  return (
    <>
      {sfx && <Sequence from={at} layout="none"><Audio src={staticFile(`sfx/${sfx}.mp3`)} volume={vol} /></Sequence>}
      {sfx && out !== undefined && <Sequence from={out} layout="none"><Audio src={staticFile('sfx/pop_low.mp3')} volume={vol * 0.7} /></Sequence>}
      {ring && t < 16 && (
        <div style={{position: 'absolute', left: x, top: y, width: w * 1.15, height: w * 1.15, borderRadius: '50%',
          border: `${interpolate(ringP, [0, 1], [10, 1])}px solid ${color}`, opacity: 1 - ringP,
          transform: `translate(-50%, -50%) scale(${0.5 + ringP * 0.75})`}} />
      )}
      {dots && t < 18 && Array.from({length: 7}).map((_, i) => {
        const a = (i / 7) * Math.PI * 2 + 0.4;
        const d = interpolate(t, [0, 16], [w * 0.35, w * 0.85], {...ease, easing: Easing.out(Easing.cubic)});
        const r = interpolate(t, [0, 16], [14, 0], ease);
        return <div key={i} style={{position: 'absolute', left: x + Math.cos(a) * d, top: y + Math.sin(a) * d, width: r, height: r, borderRadius: '50%',
          background: i % 2 ? color : C.paper, transform: 'translate(-50%, -50%)'}} />;
      })}
      {sc > 0.001 && (
        <div style={{position: 'absolute', left: x, top: y, width: w,
          transform: `translate(-50%, -50%) rotate(${rot + wig}deg) scale(${sc * (1 + sq)}, ${sc * (1 - sq)})`}}>
          {children}
        </div>
      )}
    </>
  );
};

/** A picture as a bubble: rounded card (paper border) or a bare cut-out PNG */
export const BubbleImg: React.FC<React.ComponentProps<typeof Bubble> extends infer P ? Omit<P & {src: string; card?: boolean; round?: boolean}, 'children'> : never> = ({src, card = true, round, ...p}) => (
  <Bubble {...p}>
    <Img src={staticFile(src)} style={{width: '100%', display: 'block', borderRadius: round ? '50%' : card ? 18 : 0,
      border: card ? `10px solid ${C.paper}` : undefined, boxShadow: card ? '0 18px 40px rgba(0,0,0,.45)' : undefined,
      filter: card ? undefined : 'drop-shadow(0 14px 26px rgba(0,0,0,.45))'}} />
  </Bubble>
);
