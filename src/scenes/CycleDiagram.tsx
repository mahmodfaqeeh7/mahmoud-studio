import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop, staggerAt} from '../lib/anim';

export type CycleDiagramProps = {title?: string; steps: string[]};

/** Steps around a loop; the "active" step travels around, showing a cycle that feeds itself. */
export const CycleDiagram: React.FC<CycleDiagramProps> = ({title, steps}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const n = steps.length;
  const cx = 960, cy = 590, R = 300;
  const builtAt = staggerAt(n, n + 1, durationInFrames, 10, 60);
  const active = f > builtAt ? Math.floor((f - builtAt) / 18) % n : -1;
  const ang = (i: number) => -Math.PI / 2 - (i * 2 * Math.PI) / n; // counter-clockwise reads right-to-left
  const t = pop(f, 0, fps, 18);
  return (
    <AbsoluteFill>
      <Backdrop />
      {title && (
        <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 76,
          color: C.paper, opacity: t}}>{title}</div>
      )}
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.mist} strokeOpacity={0.35} strokeWidth={6} strokeDasharray="14 18"
          strokeDashoffset={-f * 1.5} />
      </svg>
      {steps.map((s, i) => {
        const at = staggerAt(i, n + 1, durationInFrames, 10, 60);
        const p = pop(f, at, fps, 12);
        const x = cx + R * Math.cos(ang(i)), y = cy + R * Math.sin(ang(i));
        const hot = i === active;
        return (
          <div key={i} style={{position: 'absolute', left: x - 170, top: y - 62, width: 340, height: 124, borderRadius: 62,
            background: hot ? C.orange : C.navy, border: `4px solid ${hot ? C.orange : C.cobalt}`, transform: `scale(${p * (hot ? 1.08 : 1)})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl',
            fontFamily: F.ar, fontWeight: 900, fontSize: 42, color: hot ? C.night : C.paper, boxShadow: '0 18px 40px rgba(0,0,0,.4)'}}>
            {s}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
