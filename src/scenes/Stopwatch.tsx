import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

/** A stopwatch that drops from one value to another (seconds), e.g. 150 s (2003) → 47 s (2016–2020). */
export type StopwatchProps = {from: number; to: number; fromLabel: string; toLabel: string};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export const Stopwatch: React.FC<StopwatchProps> = ({from, to, fromLabel, toLabel}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const a = durationInFrames * 0.3, b = durationInFrames * 0.7;
  const v = interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const done = f > b;
  const ring = Math.min(1, v / Math.max(from, to));
  return (
    <AbsoluteFill>
      <Backdrop glow={0.35} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: pop(f, 0, fps, 14)}}>
        <svg width={560} height={560} viewBox="0 0 560 560">
          <circle cx={280} cy={280} r={240} fill="none" stroke={C.navy} strokeWidth={34} />
          <circle cx={280} cy={280} r={240} fill="none" stroke={done ? C.orange : C.cobalt} strokeWidth={34} strokeLinecap="round"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-90 280 280)" />
          <rect x={255} y={0} width={50} height={36} rx={8} fill={C.mist} />
        </svg>
        <div style={{position: 'absolute', fontFamily: F.en, fontWeight: 800, fontSize: 170, color: done ? C.orange : C.paper, direction: 'ltr'}}>{fmt(v)}</div>
      </AbsoluteFill>
      <div dir="rtl" lang="ar" style={{position: 'absolute', bottom: 170, width: '100%', textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 56, color: done ? C.orange : C.paper}}>
        {done ? toLabel : fromLabel}
      </div>
    </AbsoluteFill>
  );
};
