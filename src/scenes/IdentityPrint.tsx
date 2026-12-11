import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

export type IdentityPrintProps = {title: string};

/** A fingerprint (your identity) draws itself in orange, then identical grey copies close in around it. */
const ridges = Array.from({length: 13}, (_, i) => {
  const rx = 40 + i * 17, ry = 56 + i * 21, gap = 0.18 + (i % 3) * 0.07;
  const a0 = -Math.PI / 2 + gap, a1 = Math.PI * 1.5 - gap;
  const pt = (a: number) => `${200 + rx * Math.cos(a)} ${260 + ry * Math.sin(a) * (a > Math.PI * 0.5 && a < Math.PI * 1.5 ? 1 : 0.92)}`;
  const steps = 40;
  let d = `M ${pt(a0)}`;
  for (let s = 1; s <= steps; s++) d += ` L ${pt(a0 + ((a1 - a0) * s) / steps)}`;
  return d;
});

const Print: React.FC<{color: string; draw: number; size: number; width?: number}> = ({color, draw, size, width = 7}) => (
  <svg viewBox="0 0 400 540" width={size} height={size * 1.35}>
    {ridges.map((d, i) => (
      <path key={i} d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, draw * 1.4 - i * 0.03))} />
    ))}
  </svg>
);

export const IdentityPrint: React.FC<IdentityPrintProps> = ({title}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const draw = interpolate(f, [0, Math.min(60, durationInFrames * 0.4)], [0, 1], {extrapolateRight: 'clamp'});
  const copiesAt = Math.min(durationInFrames * 0.45, 70);
  const t = pop(f, 20, fps, 16);
  const copies = [-2, -1, 1, 2].flatMap((x) => [-1, 0, 1].map((y) => ({x, y})));
  return (
    <AbsoluteFill>
      <Backdrop glow={0.3} />
      {copies.map(({x, y}, i) => {
        const s = pop(f, copiesAt + i * 2, fps, 18);
        return (
          <div key={i} style={{position: 'absolute', left: 960 - 110 + x * 380 * (1.4 - s * 0.4), top: 540 - 150 + y * 330 * (1.4 - s * 0.4), opacity: s * 0.45}}>
            <Print color={C.mist} draw={1} size={220} width={6} />
          </div>
        );
      })}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{filter: `drop-shadow(0 0 30px rgba(255,122,0,.45))`, marginTop: -260}}>
          <Print color={C.orange} draw={draw} size={300} />
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', bottom: 210, width: '100%', textAlign: 'center', direction: 'rtl', fontFamily: F.ar, fontWeight: 900,
        fontSize: 110, color: C.paper, opacity: t, transform: `translateY(${(1 - t) * 30}px)`, textShadow: '0 8px 30px rgba(0,0,0,.6)'}}>{title}</div>
    </AbsoluteFill>
  );
};
