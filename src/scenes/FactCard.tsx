import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop, staggerAt} from '../lib/anim';

export type FactCardProps = {name: string; facts: string[]; portrait?: string | null; portraitPrompt?: string; portraitRef?: string};

/** Person card: drawn portrait (or silhouette until it exists), name, facts that stack in. */
export const FactCard: React.FC<FactCardProps> = ({name, facts, portrait}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const p = pop(f, 0, fps, 15);
  const nm = pop(f, 8, fps, 16);
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{position: 'absolute', right: 150, top: 190, width: 560, height: 700, borderRadius: 34, overflow: 'hidden',
        background: `linear-gradient(160deg, ${C.navy}, ${C.night})`, border: `5px solid ${C.cobalt}`,
        transform: `translateX(${(1 - p) * 200}px) rotate(${(1 - p) * 4}deg)`, opacity: p, boxShadow: '0 40px 90px rgba(0,0,0,.55)'}}>
        {portrait ? (
          <Img src={staticFile(portrait)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + (f / durationInFrames) * 0.06})`}} />
        ) : (
          <svg viewBox="0 0 560 700" style={{width: '100%', height: '100%'}}>
            <circle cx={280} cy={270} r={120} fill={C.cobalt} opacity={0.35} />
            <path d="M80 700 C 90 520, 190 440, 280 440 S 470 520, 480 700 Z" fill={C.cobalt} opacity={0.35} />
            <text x={280} y={300} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={110} fill={C.paper} opacity={0.5}>?</text>
          </svg>
        )}
      </div>
      <div style={{position: 'absolute', right: 790, top: 220, width: 1000, direction: 'rtl'}}>
        <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 104, color: C.paper, opacity: nm, transform: `translateX(${(1 - nm) * 40}px)`}}>{name}</div>
        <div style={{width: 160 * nm, height: 10, background: C.orange, borderRadius: 5, margin: '10px 0 44px'}} />
        {facts.map((t, i) => {
          const s = pop(f, staggerAt(i, facts.length, durationInFrames, 20), fps);
          return (
            <div key={i} style={{fontFamily: F.ar, fontWeight: 700, fontSize: 52, color: C.paper, marginBottom: 26, opacity: s,
              transform: `translateY(${(1 - s) * 24}px)`, display: 'flex', alignItems: 'center', gap: 20}}>
              <span style={{width: 18, height: 18, borderRadius: '50%', background: C.cobalt, flexShrink: 0}} />
              {t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
