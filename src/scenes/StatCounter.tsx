import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Kinetic, useKinetic} from '../motion/Kinetic';
import {Backdrop} from '../components/Backdrop';

export type StatCounterProps = {value: number; prefix?: string; suffix?: string; label: string; decimals?: number};

/** A number that counts up, with a ring filling around it. */
export const StatCounter: React.FC<StatCounterProps> = ({value, prefix = '', suffix = '', label, decimals = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = interpolate(f, [6, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const lab = spring({frame: f - 40, fps, config: {damping: 16}});
  const kin = useKinetic([label], 34);
  const R = 300, L = 2 * Math.PI * R;
  const text = `${prefix}${value.toFixed(decimals)}${suffix}`;
  const size = text.length <= 5 ? 230 : text.length <= 7 ? 170 : 130;
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <svg width={720} height={720} style={{position: 'absolute', transform: `translateY(${kin ? -70 : 0}px) rotate(-90deg)`}}>
          <circle cx={360} cy={360} r={R} stroke={C.navy} strokeWidth={22} fill="none" />
          <circle cx={360} cy={360} r={R} stroke={C.cobalt} strokeWidth={22} fill="none" strokeLinecap="round"
            strokeDasharray={L} strokeDashoffset={L * (1 - p * 0.92)} />
        </svg>
        <div style={{fontFamily: F.en, fontWeight: 800, fontSize: size, color: C.orange, direction: 'ltr', letterSpacing: -6, lineHeight: 1, transform: kin ? 'translateY(-70px)' : undefined}}>
          {prefix}{(value * p).toFixed(decimals)}{suffix}
        </div>
        <div style={{position: 'absolute', bottom: kin ? 205 : 120, direction: 'rtl', fontFamily: F.ar, fontWeight: 700, fontSize: 48,
          color: C.paper, ...(kin ? {} : {opacity: lab, transform: `translateY(${(1 - lab) * 20}px)`})}}><Kinetic text={label} at={kin?.[0]} /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
