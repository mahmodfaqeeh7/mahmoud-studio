import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';

export type TitleCardProps = {kicker?: string; line: string; highlight?: string};

/** Big statement; the key word sits in the orange box. */
export const TitleCard: React.FC<TitleCardProps> = ({kicker, line, highlight}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f - 4, fps, config: {damping: 16}});
  const b = spring({frame: f - 14, fps, config: {damping: 11}});
  const k = spring({frame: f, fps, config: {damping: 20}});
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', direction: 'rtl', gap: 18}}>
        {kicker && (
          <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 40, color: C.mist, opacity: k, letterSpacing: 1}}>{kicker}</div>
        )}
        <div style={{display: 'flex', alignItems: 'center', gap: 34, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1700}}>
          <span style={{fontFamily: F.ar, fontWeight: 900, fontSize: 150, color: C.paper, lineHeight: 1.15,
            opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>{line}</span>
          {highlight && (
            <span style={{fontFamily: F.ar, fontWeight: 900, fontSize: 150, color: C.night, background: C.orange,
              lineHeight: 1.15, padding: '0 34px 22px', borderRadius: 18, boxShadow: '0 12px 0 #b35500',
              transform: `scale(${b}) rotate(${(1 - b) * -6}deg)`}}>{highlight}</span>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
