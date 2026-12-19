// Episode 4 board runs (skill: mahmoud-board). One scene = one step of a run. Earlier steps stay drawn (at = -9999),
// the current step draws itself on its voice cues, and the camera slides 25–50% of a screen to the new spot.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F} from '../brand';
import {Arrow, BoardSurface, camAt, ease, Pop, Stamp, Strike, Write} from './kit';
import {LogoTile} from './vox';
import {EP5_RUNS} from './Ep5Runs';

type T = (k: number) => number;               // cue frame of element k in this step (or -9999 if the step is done)
type Run = {stops: {x: number; y: number; s?: number}[]; steps: ((t: T) => React.ReactNode)[]};

const Lock: React.FC<{open?: boolean; size?: number; color?: string}> = ({open, size = 220, color = C.paper}) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115">
    <path d={open ? 'M28 50 V30 a22 22 0 0 1 44 0 V22' : 'M28 50 V30 a22 22 0 0 1 44 0 V50'} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" />
    <rect x={12} y={50} width={76} height={60} rx={12} fill={color} />
    <circle cx={50} cy={76} r={8} fill={C.night} /><rect x={46} y={78} width={8} height={18} rx={3} fill={C.night} />
  </svg>
);
const Key: React.FC<{size?: number; color?: string}> = ({size = 200, color = C.orange}) => (
  <svg width={size} height={size * 0.5} viewBox="0 0 100 50">
    <circle cx={18} cy={25} r={15} fill="none" stroke={color} strokeWidth={8} />
    <path d="M33 25 H95 M80 25 V38 M90 25 V35" stroke={color} strokeWidth={8} strokeLinecap="round" />
  </svg>
);
const Mailbox: React.FC = () => (
  <svg width={320} height={300} viewBox="0 0 160 150">
    <rect x={20} y={20} width={120} height={110} rx={14} fill={C.navy} stroke={C.cobalt} strokeWidth={5} />
    <rect x={45} y={38} width={70} height={10} rx={5} fill={C.night} />
    <circle cx={80} cy={100} r={9} fill={C.orange} />
  </svg>
);
const Box: React.FC<{text: string; w?: number; color?: string; latin?: boolean}> = ({text, w = 300, color = C.cobalt, latin}) => (
  <div style={{width: w, padding: '22px 0', textAlign: 'center', borderRadius: 22, border: `5px solid ${color}`, background: `${C.navy}cc`,
    fontFamily: latin ? F.en : F.ar, fontWeight: latin ? 800 : 900, fontSize: latin ? 64 : 48, color: C.paper, direction: latin ? 'ltr' : 'rtl'}}>{text}</div>
);
const Qubit: React.FC<{spin?: number}> = ({spin = 0}) => (
  <svg width={300} height={300} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={40} fill={`${C.cobalt}33`} stroke={C.cobalt} strokeWidth={2.5} />
    <ellipse cx={50} cy={50} rx={40} ry={12} fill="none" stroke={`${C.mist}88`} strokeWidth={1.5} />
    <line x1={50} y1={50} x2={50 + 34 * Math.cos(spin)} y2={50 - 34 * Math.sin(spin)} stroke={C.orange} strokeWidth={4} strokeLinecap="round" />
    <text x={50} y={8} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={9} fill={C.paper}>0</text>
    <text x={50} y={99} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={9} fill={C.paper}>1</text>
  </svg>
);
const Maze: React.FC<{draw: number; smart?: boolean}> = ({draw, smart}) => {
  const walls = 'M10 10 H190 V190 H10 Z M50 10 V90 M90 50 V150 M130 10 V110 M50 130 H130 M170 50 V190 M10 170 H90';
  const naive = 'M30 30 V110 H70 V30 H110 V130 H30 V180 H150 V30 H180';
  const clever = 'M30 30 V110 H70 V150 H150 V180 H185';
  const path = smart ? clever : naive;
  return (
    <svg width={420} height={420} viewBox="0 0 200 200">
      <path d={walls} fill="none" stroke={C.mist} strokeWidth={5} strokeLinecap="round" />
      <path d={path} fill="none" stroke={smart ? C.orange : '#E5484D'} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={smart ? '600' : '8 8'} strokeDashoffset={smart ? 600 * (1 - draw) : 0} opacity={smart ? 1 : draw} />
    </svg>
  );
};

const RUNS: Record<string, Run> = {
  // Chapter 2 · the lock you don't see (B24–B32)
  keys: {
    stops: [{x: 1000, y: 700}, {x: 1600, y: 980}, {x: 1150, y: 1380}, {x: 1750, y: 1640}, {x: 1250, y: 2000}, {x: 1850, y: 2300}, {x: 1500, y: 2650}, {x: 2150, y: 2900}, {x: 1800, y: 2780, s: 0.62}],
    steps: [
      (t) => <>
        <Pop at={t(0)} x={1000} y={640} from="scale"><Lock size={200} /></Pop>
        <Write at={t(1)} x={1000} y={830} text="التشفير بالمفتاح العام" size={72} />
        <Write at={t(2)} x={1000} y={925} text="Public-Key Cryptography" size={48} font={F.en} weight={800} color={C.orange} ltr />
      </>,
      (t) => <>
        <Arrow at={t(0)} from={[1240, 1010]} to={[1460, 900]} bend={-60} />
        <Pop at={t(0)} x={1720} y={880}><Box text="سهل" color={C.cobalt} /></Pop>
        <Pop at={t(1)} x={1720} y={1080}><Box text="مستحيل تقريباً" color="#E5484D" w={380} /></Pop>
      </>,
      (t) => <>
        <Write at={t(0)} x={1150} y={1330} text="17 × 23 = 391" size={96} font={F.en} weight={800} ltr />
        <Write at={t(1)} x={1150} y={1450} text="جزء من الثانية ✓" size={50} color={C.mist} weight={700} />
      </>,
      (t) => <>
        <Write at={t(0)} x={1750} y={1590} text="391 = ? × ?" size={96} font={F.en} weight={800} color={C.orange} ltr />
        <Write at={t(1)} x={1750} y={1710} text="بأرقام كبيرة… آلاف السنين" size={52} hi="آلاف" />
      </>,
      (t) => <>
        <Pop at={t(0)} x={1150} y={1990} from="scale"><Lock size={210} /></Pop>
        <Pop at={t(1)} x={1400} y={2010} from="scale"><Key size={190} /></Pop>
        <Write at={t(1)} x={1250} y={2180} text="بيسكّر سهل… بيفتح بالمفتاح" size={54} />
      </>,
      (t) => <>
        <Pop at={t(0)} x={1850} y={2260} from="scale"><Mailbox /></Pop>
        <Write at={t(1)} x={1850} y={2470} text="أي حدا بيرمي رسالة" size={50} />
        <Write at={t(2)} x={1850} y={2550} text="بس صاحب المفتاح بيفتح" size={50} hi="المفتاح" />
      </>,
      (t) => <>
        <Arrow at={t(0)} from={[1700, 2600]} to={[1560, 2560]} bend={30} />
        <Write at={t(0)} x={1440} y={2640} text="الفتحة = المفتاح العام" size={58} />
        <Pop at={t(1)} x={1440} y={2760} from="scale"><Key size={150} /></Pop>
        <Write at={t(1)} x={1440} y={2850} text="بجيبتك = المفتاح السري" size={58} hi="السري" />
      </>,
      (t) => <>
        <LogoTile at={t(0)} x={2050} y={2860} src="thumbs/logo_bitcoin.png" size={190} />
        <Write at={t(1)} x={2300} y={2830} text="مفتاح سري" size={52} />
        <Write at={t(1)} x={2300} y={2910} text="↓" size={52} />
        <Write at={t(2)} x={2300} y={2990} text="عنوان عام" size={52} />
      </>,
      (t) => <>
        <Write at={t(0)} x={1800} y={3140} text="سري ← عام: سهل ✓" size={60} />
        <Write at={t(1)} x={1800} y={3240} text="عام ← سري: مستحيل ✗" size={60} />
        <Stamp at={t(2)} x={1800} y={3370} text="لهسا" size={96} rot={-8} />
      </>,
    ],
  },
  // Chapter 3 · the thief who doesn't try every key (B34–B40)
  quantum: {
    stops: [{x: 1000, y: 700}, {x: 1550, y: 1000}, {x: 1100, y: 1350}, {x: 1700, y: 1650}, {x: 1250, y: 1980}, {x: 1850, y: 2300}, {x: 1850, y: 2300}],
    steps: [
      (t) => <>
        <Pop at={t(0)} x={880} y={650}><Box text="0" latin w={150} /></Pop>
        <Pop at={t(1)} x={1110} y={650}><Box text="1" latin w={150} /></Pop>
        <Write at={t(0)} x={1000} y={800} text="بِت: يا صفر… يا واحد" size={54} />
      </>,
      (t) => <>
        <QubitAnim at={t(0)} x={1550} y={930} />
        <Write at={t(1)} x={1550} y={1120} text="كيوبت" size={76} />
        <Write at={t(2)} x={1550} y={1210} text="Qubit" size={52} font={F.en} weight={800} color={C.orange} ltr />
      </>,
      (t) => <>
        <Write at={t(0)} x={1100} y={1330} text="0 و 1" size={110} font={F.en} weight={800} color={C.orange} ltr />
        <Write at={t(1)} x={1100} y={1460} text="أكتر من احتمال… بنفس اللحظة" size={54} />
      </>,
      (t) => <>
        <Write at={t(0)} x={1700} y={1620} text="مش أسرع بكل إشي" size={66} />
        <Pop at={t(1)} x={1700} y={1750}><Box text="ألعاب أسرع" w={360} /></Pop>
        <Strike at={t(1) + 8} x={1700} y={1752} w={330} />
      </>,
      (t) => <>
        <Write at={t(0)} x={1250} y={1940} text="بمسائل معينة…" size={60} />
        <Write at={t(1)} x={1250} y={2050} text="من عالم تاني" size={96} hi="تاني" />
      </>,
      (t) => <>
        <MazeAnim at={t(0)} x={1850} y={2300} smart={false} />
        <Write at={t(1)} x={2200} y={2200} text="طريق ورا طريق" size={54} color={C.mist} weight={700} />
      </>,
      (t) => <>
        <MazeAnim at={t(0)} x={1850} y={2300} smart />
        <Write at={t(1)} x={2200} y={2400} text="بيلاقي النمط" size={66} hi="النمط" />
      </>,
    ],
  },
  // Chapter 6 · coins with visible keys (B66–B69)
  exposed: {
    stops: [{x: 1000, y: 700}, {x: 1600, y: 980}, {x: 1150, y: 1380}, {x: 1450, y: 1150, s: 0.72}],
    steps: [
      (t) => <>
        <LogoTile at={t(0)} x={700} y={680} src="thumbs/logo_bitcoin.png" size={220} />
        <CountUp at={t(1)} x={1200} y={640} to={7000000} />
        <Write at={t(2)} x={1200} y={760} text="مفاتيحهم العامة ظاهرة" size={56} />
      </>,
      (t) => <>
        <Pop at={t(0)} x={1480} y={960}><Box text="عناوين من البداية" w={420} /></Pop>
        <Pop at={t(1)} x={1480} y={1110}><Box text="عنوان أكتر من مرة" w={420} color={C.orange} /></Pop>
      </>,
      (t) => <>
        <Pop at={t(0)} x={1150} y={1340}>
          <div style={{width: 560, padding: '24px 30px', borderRadius: 20, background: C.paper, fontFamily: F.en, fontWeight: 800, fontSize: 34, color: C.night, direction: 'ltr'}}>bc1q…7f3a · <span style={{color: '#E5484D'}}>public key: 02a9…</span></div>
        </Pop>
        <Write at={t(1)} x={1150} y={1480} text="مكشوف للكل" size={60} hi="مكشوف" />
      </>,
      (t) => <>
        <Stamp at={t(0)} x={1800} y={1330} text="مش اليوم" size={92} rot={-9} />
        <Write at={t(1)} x={1800} y={1480} text="بس أول هدف… إذا انكسر القفل" size={58} />
      </>,
    ],
  },
};

const QubitAnim: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const f = useCurrentFrame();
  return <Pop at={at} x={x} y={y} from="scale"><Qubit spin={f / 9} /></Pop>;
};
const MazeAnim: React.FC<{at: number; x: number; y: number; smart: boolean}> = ({at, x, y, smart}) => {
  const d = ease(Math.min(1, Math.max(0, (useCurrentFrame() - at) / 45)));
  return <Pop at={at} x={x} y={y}><Maze draw={d} smart={smart} /></Pop>;
};
const CountUp: React.FC<{at: number; x: number; y: number; to: number}> = ({at, x, y, to}) => {
  const v = Math.round(interpolate(useCurrentFrame() - at, [0, 30], [0, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}));
  if (useCurrentFrame() < at) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', fontFamily: F.en, fontWeight: 800, fontSize: 120, color: C.orange, direction: 'ltr'}}>{v.toLocaleString('en-US')}</div>;
};

const ALL: Record<string, Run> = {...RUNS, ...EP5_RUNS};
export type BoardRunProps = {run: string; step: number; cues?: number[][]};

export const BoardRun: React.FC<BoardRunProps> = ({run, step, cues = []}) => {
  const f = useCurrentFrame();
  const R = ALL[run];
  const cam = camAt(f, step === 0 ? [{...R.stops[0], at: 0}] : [{...R.stops[step - 1], at: 0}, {...R.stops[step], at: 34}]);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', transformOrigin: '0 0', transform: `translate(960px, 540px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`}}>
        <BoardSurface />
        {R.steps.slice(0, step + 1).map((render, i) => (
          <React.Fragment key={i}>{render((k) => (i < step ? -9999 : cues[i]?.[k] ?? 30 + k * 18))}</React.Fragment>
        ))}
      </div>
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', background: `radial-gradient(ellipse 55% 50% at ${50 + Math.sin(f / 90) * 6}% ${50 + Math.cos(f / 110) * 5}%, rgba(11,75,212,.25), transparent 70%)`}} />
    </AbsoluteFill>
  );
};
