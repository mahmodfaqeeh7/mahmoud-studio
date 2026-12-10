import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

export type MoodSceneProps = {text: string; sub?: string; icon?: string};

const rnd = (s: number) => {
  const x = Math.sin(s * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Atmospheric fallback when a Veo clip or image isn't available: drifting light particles + one key phrase. */
export const MoodScene: React.FC<MoodSceneProps> = ({text, sub, icon}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = pop(f, 8, fps, 20);
  const zoom = interpolate(f, [0, durationInFrames], [1, 1.06]);
  return (
    <AbsoluteFill>
      <Backdrop glow={0.5} />
      {Array.from({length: 40}, (_, i) => {
        const x = rnd(i) * 1920, y0 = rnd(i + 99) * 1080, sp = 0.3 + rnd(i + 7) * 0.9, r = 2 + rnd(i + 3) * 5;
        const y = (y0 - f * sp + 1080) % 1080;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: '50%',
          background: i % 7 === 0 ? C.orange : C.cobalt, opacity: 0.25 + rnd(i + 5) * 0.5, filter: 'blur(0.5px)'}} />;
      })}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 20, transform: `scale(${zoom})`, direction: 'rtl'}}>
        {icon && <div style={{fontSize: 110, opacity: t}}>{icon}</div>}
        <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 104, color: C.paper, textAlign: 'center', maxWidth: 1500, lineHeight: 1.25,
          opacity: t, transform: `translateY(${(1 - t) * 30}px)`, textShadow: '0 10px 40px rgba(0,0,0,.6)'}}>{text}</div>
        {sub && <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 44, color: C.mist, opacity: pop(f, 20, fps, 20)}}>{sub}</div>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
