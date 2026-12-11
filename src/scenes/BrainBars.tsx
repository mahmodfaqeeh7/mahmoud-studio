import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, ltrIfLatin} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

export type BrainBarsProps = {groups: {label: string; level: number; quote: string}[]; caption?: string};

/** MIT "Your Brain on ChatGPT": brain connectivity per group (bars), then how many could quote their own essay.
 *  The lowest group's number is the one orange thing. */
export const BrainBars: React.FC<BrainBarsProps> = ({groups, caption}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const qAt = durationInFrames * 0.5;
  const low = groups.reduce((a, g, i) => (g.level < groups[a].level ? i : a), 0);
  const cap = pop(f, qAt - 10, fps, 16);
  return (
    <AbsoluteFill>
      <Backdrop glow={0.3} />
      <div style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center', direction: 'rtl', fontFamily: F.ar, fontWeight: 900,
        fontSize: 64, color: C.paper, opacity: pop(f, 0, fps, 18)}}>نشاط الدماغ وهم بيكتبوا</div>
      <div style={{position: 'absolute', top: 240, left: 200, right: 200, display: 'flex', flexDirection: 'column', gap: 70, direction: 'rtl'}}>
        {groups.map((g, i) => {
          const grow = interpolate(f, [12 + i * 10, 50 + i * 10], [0, g.level], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
          const q = pop(f, qAt + i * 12, fps, 12);
          const isLow = i === low;
          return (
            <div key={g.label} style={{display: 'flex', alignItems: 'center', gap: 40}}>
              <div style={{width: 340, fontFamily: F.ar, fontWeight: 700, fontSize: 50, color: C.paper, ...ltrIfLatin(g.label)}}>{g.label}</div>
              <div style={{flex: 1, height: 70, background: C.navy, borderRadius: 35, overflow: 'hidden'}}>
                <div style={{width: `${grow * 100}%`, height: '100%', borderRadius: 35, background: C.cobalt,
                  boxShadow: `0 0 ${grow * 40}px rgba(11,75,212,.8)`}} />
              </div>
              <div style={{width: 260, textAlign: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 84, direction: 'ltr',
                color: isLow ? C.orange : C.paper, opacity: q, transform: `scale(${0.6 + q * 0.4})`}}>{g.quote}</div>
            </div>
          );
        })}
      </div>
      {caption && (
        <div style={{position: 'absolute', bottom: 200, left: 200, direction: 'rtl', fontFamily: F.ar, fontWeight: 700, fontSize: 46,
          color: C.mist, opacity: cap}}>← {caption}</div>
      )}
    </AbsoluteFill>
  );
};
