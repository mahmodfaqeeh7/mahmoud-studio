import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Kinetic, useKinetic} from '../motion/Kinetic';
import {Backdrop} from '../components/Backdrop';

export type TitleCardProps = {kicker?: string; line: string; highlight?: string};

/** Big statement; the key word sits in the orange box. */
export const TitleCard: React.FC<TitleCardProps> = ({kicker, line, highlight}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f - 4, fps, config: {damping: 16}});
  const b = spring({frame: f - 14, fps, config: {damping: 11}});
  const k = spring({frame: f, fps, config: {damping: 20}});
  // When the key word is already part of the sentence it is boxed in place (never written twice).
  let i = highlight ? line.indexOf(highlight) : -1;
  if (i > 0 && /(^|\s)و$/.test(line.slice(0, i))) { i -= 1; highlight = `و${highlight}`; }   // a leading «و» goes inside the box, never alone at a line end
  const inline = i >= 0;
  const size = !inline || line.length <= 26 ? 150 : line.length <= 42 ? 126 : 106;
  const box = highlight && (
    <span style={{display: 'inline-block', fontFamily: F.ar, fontWeight: 900, fontSize: size, color: C.night, background: C.orange, whiteSpace: 'nowrap',
      lineHeight: 1.15, padding: `0 ${size * 0.2}px ${size * 0.147}px`, borderRadius: 18, boxShadow: '0 12px 0 #b35500',
      transform: `scale(${b}) rotate(${(1 - b) * -6}deg)`}}>{highlight}</span>
  );
  const kin = useKinetic([line], 8);
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', direction: 'rtl', gap: 18}}>
        {kicker && (
          <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 40, color: C.mist, opacity: k, letterSpacing: 1}}>{kicker}</div>
        )}
        <div style={{display: 'flex', alignItems: 'center', gap: 34, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1700}}>
          <span style={{fontFamily: F.ar, fontWeight: 900, fontSize: size, color: C.paper, lineHeight: inline ? 1.5 : 1.15, textAlign: 'center',
            ...(kin ? {} : {opacity: a, transform: `translateY(${(1 - a) * 40}px)`})}}>
            {kin ? <Kinetic text={line} at={kin[0]} hi={inline ? highlight : undefined} box={{lineHeight: 1.15, padding: `0 ${size * 0.2}px ${size * 0.147}px`, borderRadius: 18, boxShadow: '0 12px 0 #b35500'}} /> : inline ? <>{line.slice(0, i)}{box}{line.slice(i + highlight!.length)}</> : line}
          </span>
          {highlight && !inline && box}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
