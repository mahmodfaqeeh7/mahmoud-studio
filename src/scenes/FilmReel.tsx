import React from 'react';
import {AbsoluteFill, Easing, Freeze, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {BoardSurface} from '../board/kit';
import {Kinetic, useKinetic} from '../motion/Kinetic';

/** Several short film shots inside ONE paper frame (film episodes from Ep7): the frame never leaves, the shots push each other through it.
 *  Clips come from film.json `reels` (tools/film_media.py: ≤4 s each, muted). They slow down to 0.7× at most, then the last one holds with a slow push. */
export type FilmReelProps = {clips: {src: string; ms: number}[]; title?: string; sub?: string; credit?: string; rot?: number; cropBottom?: number; side?: 'left' | 'right'; full?: boolean; big?: boolean};
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const FilmReel: React.FC<FilmReelProps> = ({clips, title, sub, credit, rot = -1.4, cropBottom = 0.15, side = 'left', full, big}) => {
  const f = useCurrentFrame(); const {fps, durationInFrames: D} = useVideoConfig();
  const kin = useKinetic([title ?? '', sub ?? ''], 14, 60);
  const W = full ? 1920 : big ? 1660 : title ? 1230 : 1560, H = full ? 1080 : Math.round((W / 2.4) * (1 - cropBottom)), at = full ? 0 : 6;
  const total = clips.reduce((a, c) => a + (c.ms / 1000) * fps, 0), rate = Math.min(1, Math.max(0.7, total / Math.max(1, D - at)));
  let t = at; const seq = clips.map((c) => { const n = Math.max(6, Math.floor(((c.ms / 1000) * fps) / rate) - 2), from = t; t += n; return {...c, from, n}; });
  const sp = spring({frame: Math.max(0, f - at), fps, config: {damping: 15, stiffness: 120}});
  const cx = title && !big ? (side === 'left' ? 730 : 1190) : 960, tx = side === 'left' ? 1630 : 290;
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0}}><BoardSurface /></div>
      <div style={{position: 'absolute', left: cx, top: full ? 540 : 510, opacity: full ? 1 : Math.min(1, Math.max(0, f - at) / 6), transform: full ? 'translate(-50%, -50%)' : `translate(-50%, -50%) rotate(${rot + (1 - sp) * 5}deg) scale(${interpolate(sp, [0, 1], [1.25, 1]) + f * 0.00012})`}}>
        <div style={{background: '#fbf8f2', padding: full ? 0 : 16, boxShadow: `16px 20px 0 ${C.night}cc, 0 30px 60px rgba(0,0,0,.45)`, position: 'relative'}}>
          <div style={{width: W, height: H, overflow: 'hidden', position: 'relative', background: '#000'}}>
            {seq.map((c, i) => {
              const last = i === seq.length - 1, next = seq[i + 1];
              const e = i === 0 ? 1 : interpolate(f, [c.from, c.from + 9], [0, 1], {...cl, easing: Easing.bezier(0.16, 1, 0.3, 1)});
              const o = next ? interpolate(f, [next.from, next.from + 9], [0, 1], {...cl, easing: Easing.bezier(0.16, 1, 0.3, 1)}) : 0;
              if (f < c.from || (next && f >= next.from + 10)) return null;
              const blur = Math.max(e > 0 && e < 1 ? (1 - e) * 10 : 0, o > 0 && o < 1 ? (1 - o) * 10 : 0);
              const vid = <OffthreadVideo src={staticFile(c.src)} muted playbackRate={rate} style={{width: W, height: full ? H : W / 2.4, objectFit: 'cover', display: 'block', transform: `scale(${1.03 + (f - c.from) * 0.0003})`, filter: 'contrast(1.05) saturate(.9)'}} />;
              return (
                <div key={i} style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - e) * -100 + o * 100}%)`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined}}>
                  <Sequence from={c.from} durationInFrames={c.n} layout="none">{vid}</Sequence>
                  {(last ? D > c.from + c.n : true) && <Sequence from={c.from + c.n} layout="none"><Freeze frame={c.n - 1}>{vid}</Freeze></Sequence>}
                </div>
              );
            })}
            <div style={{position: 'absolute', inset: 0, background: full ? 'linear-gradient(0deg, rgba(5,8,18,.8), transparent 26%), radial-gradient(ellipse at center, transparent 60%, rgba(5,8,18,.45))' : 'radial-gradient(ellipse at center, transparent 55%, rgba(7,15,38,.5))'}} />
          </div>
          {credit && <div style={{position: 'absolute', ...(full ? {left: 60, top: 50} : {right: 20, bottom: -36}), fontFamily: F.en, fontWeight: 800, fontSize: 18, color: C.mist, direction: 'ltr'}}>{credit}</div>}
        </div>
      </div>
      {/* big (Ep8 on): the shot fills the screen, the title is a paper label stuck on its corner */}
      {title && big && kin && <div dir="rtl" style={{position: 'absolute', right: 96, top: 168, maxWidth: 900, background: `url(${staticFile('textures/ink.png')}), ${C.paper}`, color: C.night, padding: '6px 38px 20px', borderRadius: 10, boxShadow: `10px 12px 0 ${C.night}`, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: title.length > 12 ? 78 : 96, lineHeight: 1.3,
        transform: `rotate(1.6deg) scale(${interpolate(f, [kin[0][0] - 6, kin[0][0] + 5], [0.6, 1], {...cl, easing: Easing.bezier(0.3, 1.5, 0.5, 1)})})`, transformOrigin: '100% 0', opacity: interpolate(f, [kin[0][0] - 6, kin[0][0] - 1], [0, 1], cl)}}>
        <Kinetic text={title} at={kin[0]} />
        {sub && <div style={{fontSize: 44, fontWeight: 700, color: C.cobalt, marginTop: -4}}><Kinetic text={sub} at={kin[1]} /></div>}
      </div>}
      {title && !(big && kin) && <div dir="rtl" style={{position: 'absolute', left: tx, top: 500, width: 520, transform: 'translate(-50%,-50%)', textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: title.length > 12 ? 66 : title.length > 8 ? 72 : 92, lineHeight: 1.3, color: C.paper}}>
        <Kinetic text={title} at={kin?.[0]} />
        {sub && <div style={{fontSize: 42, fontWeight: 700, color: C.mist, marginTop: 10}}><Kinetic text={sub} at={kin?.[1]} /></div>}
      </div>}
    </AbsoluteFill>
  );
};
