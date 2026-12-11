import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

export type FeedSamenessProps = {caption?: string};

/** A social feed of near-identical AI posts scrolling by; one hand-made post breaks the pattern (orange). */
const Post: React.FC<{odd?: boolean; glow?: number}> = ({odd, glow = 0}) => (
  <div style={{width: 400, height: 470, borderRadius: 26, background: '#0E1A40', border: `2px solid ${odd ? C.orange : C.navy}`,
    padding: 22, display: 'flex', flexDirection: 'column', gap: 14, boxShadow: odd ? `0 0 ${glow * 60}px rgba(255,122,0,.6)` : 'none'}}>
    <div style={{display: 'flex', gap: 12, alignItems: 'center', direction: 'rtl'}}>
      <span style={{width: 44, height: 44, borderRadius: 22, background: odd ? C.orange : C.cobalt}} />
      <span style={{width: 150, height: 16, borderRadius: 8, background: '#2a3866'}} />
    </div>
    {odd ? (
      <svg viewBox="0 0 356 300" style={{flex: 1, background: C.paper, borderRadius: 16}}>
        <path d="M30 230 C 80 120, 120 260, 170 150 S 270 60, 320 120" stroke={C.night} strokeWidth={7} fill="none" strokeLinecap="round" />
        <circle cx={250} cy={90} r={34} stroke={C.orange} strokeWidth={7} fill="none" />
        <path d="M40 60 l40 20 M60 40 l-10 50" stroke={C.night} strokeWidth={5} strokeLinecap="round" />
      </svg>
    ) : (
      <div style={{flex: 1, borderRadius: 16, background: `radial-gradient(circle at 50% 42%, #5b86ff 0 18%, #2b4fb8 32%, #142456 70%)`,
        position: 'relative'}}>
        <div style={{position: 'absolute', left: '50%', top: '42%', width: 90, height: 90, marginLeft: -45, marginTop: -45,
          borderRadius: 45, background: 'rgba(255,255,255,.55)', filter: 'blur(2px)'}} />
      </div>
    )}
    <span style={{width: '80%', height: 14, borderRadius: 7, background: '#2a3866', alignSelf: 'flex-end'}} />
    <span style={{width: '55%', height: 14, borderRadius: 7, background: '#2a3866', alignSelf: 'flex-end'}} />
  </div>
);

export const FeedSameness: React.FC<FeedSamenessProps> = ({caption}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const stopAt = durationInFrames * 0.6;
  const y = interpolate(f, [0, stopAt], [0, -1500], {extrapolateRight: 'clamp'});
  const glow = pop(f, stopAt, fps, 12);
  const cap = pop(f, stopAt + 6, fps, 16);
  const rows = 6;
  return (
    <AbsoluteFill>
      <Backdrop glow={0.2} />
      <div style={{position: 'absolute', left: 960 - 660, top: 60, transform: `translateY(${y}px)`, display: 'grid',
        gridTemplateColumns: 'repeat(3, 400px)', gap: 30}}>
        {Array.from({length: rows * 3}, (_, i) => {
          const odd = i === 13; // ends in the middle of the frame when the scroll stops
          return <div key={i} style={{opacity: odd ? 1 : 0.55 + glow * -0.2}}><Post odd={odd} glow={glow} /></div>;
        })}
      </div>
      {caption && (
        <div style={{position: 'absolute', top: 0, paddingTop: 40, paddingBottom: 60, background: 'linear-gradient(180deg, rgba(7,15,38,.95), transparent)', width: '100%', textAlign: 'center', direction: 'rtl', fontFamily: F.ar, fontWeight: 900,
          fontSize: 64, color: C.paper, opacity: cap, textShadow: '0 6px 30px rgba(0,0,0,.8)'}}>{caption}</div>
      )}
    </AbsoluteFill>
  );
};
