// Ep7 hook test (c0-1..c0-5) with the five motion rules: one shape, no cuts.
// dot -> Zain -> his empty birth certificate -> the judge's gavel -> his answer -> the world -> his name.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, F} from '../brand';
import {chain, draw, fall, lerp, out, outBack, shape, squash} from './morph';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const circle = (r: number, cy = -r) => shape(`M ${-r},${cy} A ${r},${r} 0 0 1 ${r},${cy} A ${r},${r} 0 0 1 ${-r},${cy} Z`);
const rr = (x: number, y: number, w: number, h: number, r: number) => shape(`M ${x + r},${y} L ${x + w - r},${y} Q ${x + w},${y} ${x + w},${y + r} L ${x + w},${y + h - r} Q ${x + w},${y + h} ${x + w - r},${y + h} L ${x + r},${y + h} Q ${x},${y + h} ${x},${y + h - r} L ${x},${y + r} Q ${x},${y} ${x + r},${y} Z`);
// all shapes stand on y=0
const BOY = shape('M -14,-205 C -50,-215 -52,-300 0,-300 C 52,-300 50,-215 14,-205 C 16,-196 22,-192 34,-188 C 56,-182 62,-160 66,-120 L 72,-78 C 72,-66 56,-66 54,-78 L 47,-122 L 45,-82 L 40,-6 C 40,0 8,0 8,-6 L 2,-76 L -2,-76 L -8,-6 C -8,0 -40,0 -40,-6 L -45,-82 L -47,-122 L -54,-78 C -56,-66 -72,-66 -72,-78 L -66,-120 C -62,-160 -56,-182 -34,-188 C -22,-192 -16,-196 -14,-205 Z');
const PAPER = shape('M -270,-690 L 190,-690 L 270,-610 L 270,0 L -270,0 Z');
const GAVEL = shape('M -120,-20 Q -120,0 -100,0 L 100,0 Q 120,0 120,-20 L 120,-50 L 96,-62 L 96,-122 L 560,-122 Q 582,-122 582,-140 Q 582,-158 560,-158 L 96,-158 L 96,-218 L 120,-230 L 120,-260 Q 120,-280 100,-280 L -100,-280 Q -120,-280 -120,-260 L -120,-230 L -96,-218 L -96,-62 L -120,-50 Z');
const BUBBLE = shape('M -560,-420 Q -620,-420 -620,-360 L -620,-140 Q -620,-80 -560,-80 L -120,-80 L -170,0 L -20,-80 L 560,-80 Q 620,-80 620,-140 L 620,-360 Q 620,-420 560,-420 Z');
// the judge above his bench, one outline
const BENCH = shape('M -330,-400 L -150,-400 C -150,-470 -110,-492 -34,-502 C -30,-510 -30,-518 -32,-524 C -72,-545 -70,-640 0,-640 C 70,-640 72,-545 32,-524 C 30,-518 30,-510 34,-502 C 110,-492 150,-470 150,-400 L 330,-400 L 330,-350 L 296,-350 L 296,-40 L 350,-40 L 350,0 L -350,0 L -350,-40 L -296,-40 L -296,-350 L -330,-350 Z');
const FLOOR = 850;

const A = chain([
  {at: 0, len: 1, pts: circle(38), x: 1290, y: -120, fill: C.orange},
  {at: 2, len: 11, pts: circle(38), x: 1290, y: FLOOR, fill: C.orange, moveEase: fall},
  {at: 14, len: 14, pts: BOY, x: 1290, y: FLOOR, s: 1.05, fill: C.orange},
  {at: 66, len: 18, pts: PAPER, x: 960, y: 890, fill: C.paper},
  {at: 124, len: 17, pts: GAVEL, x: 900, y: 560, rot: -34, fill: C.orange},
  {at: 145, len: 7, pts: GAVEL, x: 860, y: 752, rot: 0, fill: C.orange, ease: (t) => t, moveEase: fall},
  {at: 175, len: 18, pts: BUBBLE, x: 960, y: 760, fill: C.paper},
  {at: 242, len: 14, pts: circle(120), x: 960, y: 660, fill: C.orange},
  {at: 256, len: 26, pts: circle(120), x: 960, y: 1810, s: 10.5, fill: C.orange, ease: out},
]);
const B = chain([
  {at: 0, len: 1, pts: rr(-30, -6, 60, 6, 3), x: 960, y: FLOOR, fill: '#2b4a86', s: 0.02},
  {at: 4, len: 14, pts: rr(-820, -6, 1640, 6, 3), x: 960, y: FLOOR, fill: '#2b4a86', ease: out},
  {at: 24, len: 18, pts: BENCH, x: 640, y: FLOOR, fill: '#29488a', s: 1.12},
  {at: 62, len: 18, pts: rr(-150, -10, 300, 10, 5), x: 880, y: 505, fill: '#9aa3b5'},
  {at: 120, len: 17, pts: rr(-210, -56, 420, 56, 14), x: 860, y: 810, fill: '#2b4a86'},
  {at: 180, len: 18, pts: rr(-250, -12, 500, 12, 6), x: 960, y: 650, fill: C.orange},
  {at: 244, len: 10, pts: rr(-60, -12, 120, 12, 6), x: 960, y: 560, fill: '#f2a35a'},
  {at: 266, len: 18, pts: rr(-230, -16, 460, 16, 8), x: 960, y: 880, fill: C.night},
]);
/** text that flies in, and leaves by being pulled into whatever comes next */
const T: React.FC<{in: number; out?: number; x: number; y: number; from: [number, number]; to?: [number, number]; size: number; color: string; weight?: number; children: React.ReactNode}> = ({in: a, out: b = 9999, x, y, from, to = [960, 540], size, color, weight = 900, children}) => {
  const f = useCurrentFrame(); if (f < a || f > b + 9) return null;
  const e = interpolate(f, [a, a + 13], [0, 1], {...clamp, easing: outBack}), m = interpolate(f, [a, a + 13], [0, 1], {...clamp, easing: out}), q = interpolate(f, [b, b + 9], [0, 1], {...clamp, easing: fall});
  return <div dir="rtl" style={{position: 'absolute', left: lerp(lerp(from[0], x, m), to[0], q), top: lerp(lerp(from[1], y, m), to[1], q), transform: `translate(-50%,-50%) scale(${Math.max(0, e * (1 - q))})`, fontFamily: F.ar, fontWeight: weight, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1.2}}>{children}</div>;
};
export const HookStage: React.FC = () => {
  const f = useCurrentFrame();
  const a = draw(A, f, squash(f, 11, 0.5) * (f < 30 ? 1 : 0) + squash(f, 25, 0.16) * (f < 66 ? 1 : 0) + squash(f, 150, 0.2) * (f < 170 ? 1 : 0) + squash(f, 254, 0.18) * (f < 266 ? 1 : 0));
  const b = draw(B, f, squash(f, 150, 0.5) * (f < 165 ? 1 : 0) + squash(f, 40, 0.05) * (f < 62 ? 1 : 0));
  // one camera that never stops
  const z = interpolate(f, [0, 28, 62, 84, 124, 148, 192, 242, 320], [1.12, 1, 1.05, 1, 1.06, 1.12, 1, 1.05, 1], {...clamp});
  const hit = f >= 150 && f < 166 ? Math.exp(-(f - 150) / 3.5) * Math.sin((f - 150) * 2.4) * 16 : 0;
  const ring = interpolate(f, [150, 172], [0, 1], {...clamp, easing: out});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translateY(${hit}px) scale(${z})`}}>
        <svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}>
          {f < 72 && <path d={b.d} fill={b.fill} />}
          {f >= 150 && f < 172 && <ellipse cx={860} cy={780} rx={ring * 900} ry={ring * 260} fill="none" stroke={C.orange} strokeWidth={26 * (1 - ring)} />}
          <path d={a.d} fill={a.fill} />
          {f >= 72 && <path d={b.d} fill={b.fill} />}
        </svg>
        <T in={30} out={64} x={1500} y={600} from={[1300, 700]} to={[880, 640]} size={150} color={C.paper}>١٢؟</T>
        <T in={76} out={120} x={960} y={300} from={[960, 520]} to={[900, 500]} size={64} color={C.night}>شهادة ميلاد</T>
        <T in={79} out={121} x={1130} y={488} from={[1040, 600]} to={[900, 500]} size={44} color="#5a6478" weight={700}>الاسم</T>
        <T in={82} out={122} x={1130} y={600} from={[1040, 640]} to={[900, 500]} size={44} color="#5a6478" weight={700}>العمر</T>
        <T in={84} out={122} x={880} y={596} from={[880, 700]} to={[900, 500]} size={92} color={C.orange}>؟</T>
        <T in={184} out={240} x={1327} y={510} from={[960, 620]} to={[960, 540]} size={92} color={C.night}>لأنهم</T>
        <T in={188} out={241} x={1044} y={510} from={[960, 620]} to={[960, 540]} size={92} color={C.night}>جابوني</T>
        <T in={192} out={242} x={677} y={510} from={[960, 620]} to={[960, 540]} size={92} color={C.night}>على الدنيا</T>
        <T in={266} x={960} y={500} from={[960, 640]} size={420} color={C.night}>زين</T>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Sfx: React.FC<{at: number; src: string; v?: number}> = ({at, src, v = 0.6}) => <Sequence from={at}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
export const HookMorph: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #14264f, ${C.night} 80%)`}}>
    <CameraMotionBlur shutterAngle={200} samples={12}><HookStage /></CameraMotionBlur>
    <Sfx at={11} src="pop_low" /><Sfx at={15} src="bubble" v={0.4} /><Sfx at={30} src="pop_hi" v={0.4} /><Sfx at={62} src="whoosh_soft" /><Sfx at={120} src="whoosh_soft" /><Sfx at={150} src="paper_slap" v={1} /><Sfx at={176} src="pop" v={0.5} /><Sfx at={242} src="bubble" /><Sfx at={256} src="whoosh_soft" v={0.8} /><Sfx at={268} src="pop_low" v={0.8} />
  </AbsoluteFill>
);
