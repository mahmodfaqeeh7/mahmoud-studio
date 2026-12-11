import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

export type DiversityCollapseProps = {human: string; ai: string; caption?: string};

const N = 140;
/** Science Advances 2024 as a picture: each dot is a story. Human-only stories stay spread out;
 *  AI-helped stories shine brighter but pull together into one tight cluster. */
export const DiversityCollapse: React.FC<DiversityCollapseProps> = ({human, ai, caption}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = interpolate(f, [durationInFrames * 0.25, durationInFrames * 0.65], [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const lab = pop(f, 10, fps, 16);
  const cap = pop(f, durationInFrames * 0.7, fps, 16);
  const panel = (side: 'human' | 'ai') => {
    const cx = side === 'ai' ? 560 : 1360, cy = 480;
    return Array.from({length: N}, (_, i) => {
      const a = random(`${side}a${i}`) * Math.PI * 2, r = Math.sqrt(random(`${side}r${i}`)) * 280;
      const x0 = cx + Math.cos(a) * r, y0 = cy + Math.sin(a) * r * 0.85;
      const tight = side === 'ai' ? t : 0;
      const x = x0 + (cx + Math.cos(a) * r * 0.3 - x0) * tight;
      const y = y0 + (cy + Math.sin(a) * r * 0.3 - y0) * tight;
      const size = side === 'ai' ? 13 + tight * 5 : 13;
      const col = side === 'ai' ? C.cobalt : C.mist;
      const app = pop(f, 4 + (i % 30), fps, 20);
      return <div key={`${side}${i}`} style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size,
        borderRadius: size, background: col, opacity: app * (side === 'ai' ? 0.95 : 0.75),
        boxShadow: side === 'ai' ? `0 0 ${10 + tight * 18}px rgba(11,75,212,.9)` : 'none'}} />;
    });
  };
  return (
    <AbsoluteFill>
      <Backdrop glow={0.25} />
      {panel('ai')}
      {panel('human')}
      <div style={{position: 'absolute', left: 960, top: 150, bottom: 200, width: 2, background: C.navy}} />
      {[{x: 560, text: ai}, {x: 1360, text: human}].map(({x, text}) => (
        <div key={text} style={{position: 'absolute', left: x - 400, width: 800, top: 130, textAlign: 'center', direction: 'rtl',
          fontFamily: F.ar, fontWeight: 900, fontSize: 56, color: C.paper, opacity: lab}}>{text}</div>
      ))}
      <div style={{position: 'absolute', left: 560 - 200, width: 400, top: 790, textAlign: 'center', fontFamily: F.ar, fontWeight: 700,
        fontSize: 40, color: C.orange, opacity: t, direction: 'rtl'}}>شبه بعض</div>
      <div style={{position: 'absolute', left: 1360 - 200, width: 400, top: 790, textAlign: 'center', fontFamily: F.ar, fontWeight: 700,
        fontSize: 40, color: C.mist, opacity: t, direction: 'rtl'}}>مختلفة عن بعض</div>
      {caption && (
        <div style={{position: 'absolute', top: 40, width: '100%', textAlign: 'center', direction: 'rtl', fontFamily: F.ar, fontWeight: 900,
          fontSize: 44, color: C.paper, opacity: cap, transform: `translateY(${(1 - cap) * -20}px)`}}>{caption}</div>
      )}
    </AbsoluteFill>
  );
};
