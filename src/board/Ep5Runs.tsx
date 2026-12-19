// Episode 5 «الحفرة» board runs (skill: mahmoud-board). Same engine as Ep4Runs (BoardRun looks runs up in both).
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, F} from '../brand';
import {Arrow, ease, Pop, Stamp, Write} from './kit';

type T = (k: number) => number;
export type Run = {stops: {x: number; y: number; s?: number}[]; steps: ((t: T) => React.ReactNode)[]};

/** One floor of the pit: concrete slab, number on the wall, a food bar that shows what's left when the table arrives. */
const Floor: React.FC<{n: string; food: number; hot?: boolean; w?: number; mark?: 'ok' | 'no'}> = ({n, food, hot, w = 520, mark}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22, direction: 'ltr'}}>
    <div style={{width: 120, textAlign: 'right', fontFamily: F.en, fontWeight: 800, fontSize: 52, color: hot ? C.orange : C.mist}}>{n}</div>
    <div style={{width: w, height: 58, borderRadius: 10, background: hot ? `${C.orange}22` : `${C.navy}cc`, border: `4px solid ${hot ? C.orange : C.cobalt}`, position: 'relative', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${food * 100}%`, background: hot ? C.orange : C.paper, opacity: hot ? 0.9 : 0.75}} />
    </div>
    {mark && <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 56, color: mark === 'ok' ? C.paper : C.orange, width: 60}}>{mark === 'ok' ? '✓' : '✕'}</div>}
  </div>
);

/** Floors pop in one after another (top → bottom), food shrinking each floor. */
const Tower: React.FC<{at: number; x: number; y: number; rows: {n: string; food: number; hot?: boolean; mark?: 'ok' | 'no'}[]; gap?: number; step?: number}> = ({at, x, y, rows, gap = 84, step = 5}) => (
  <>
    {rows.map((r, i) => (
      <Pop key={r.n + i} at={at + i * step} x={x} y={y + i * gap}>
        {r.n === '⋮' ? <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 60, color: C.mist, width: 700, textAlign: 'left', paddingLeft: 70}}>⋮</div> : <Floor {...r} />}
      </Pop>
    ))}
  </>
);

/** The platform sliding down a column of floors. */
const Platform: React.FC<{at: number; x: number; y0: number; y1: number; dur?: number}> = ({at, x, y0, y1, dur = 60}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = ease(Math.min(1, (f - at) / dur));
  return (
    <div style={{position: 'absolute', left: x, top: interpolate(p, [0, 1], [y0, y1]), transform: 'translate(-50%,-50%)', width: 300, height: 46, borderRadius: 8,
      background: `linear-gradient(${C.paper}, #cfc7b8)`, boxShadow: `0 0 40px ${C.cobalt}99`}}>
      <div style={{position: 'absolute', top: -22, left: 30, right: 30, height: 24, borderRadius: '50% 50% 0 0', background: C.orange, opacity: 0.85}} />
    </div>
  );
};

const levels = (pairs: [string, number][], hot?: string, mark?: (n: string) => 'ok' | 'no' | undefined) =>
  pairs.map(([n, food]) => ({n, food, hot: n === hot, mark: mark?.(n)}));

export const EP5_RUNS: Record<string, Run> = {
  // c1-6 · «اللي بالطابق ٤٨… بياكل من اللي ضلّ من ٤٧ طابق قبله» (B18)
  ep5_rules: {
    stops: [{x: 1000, y: 560}],
    steps: [
      (t) => <>
        <Write at={t(0)} x={1000} y={90} text="الطاولة بتنزل من الطابق صفر" size={50} color={C.mist} weight={700} />
        <Tower at={t(0) + 4} x={1000} y={200} step={4}
          rows={levels([['0', 1], ['1', 0.9], ['2', 0.82], ['3', 0.74], ['⋮', 0], ['46', 0.16], ['47', 0.1], ['48', 0.05]], '48')} />
        <Platform at={t(0) + 6} x={1290} y0={170} y1={760} dur={70} />
        <Arrow at={t(1)} from={[1640, 860]} to={[1420, 790]} bend={-50} color={C.orange} />
        <Write at={t(1)} x={1700} y={900} text="إنت هون" size={64} color={C.orange} />
        <Write at={t(2)} x={1650} y={560} text="بياكل من اللي ضلّ" size={60} />
        <Write at={t(2) + 6} x={1650} y={650} text="من ٤٧ طابق" size={60} hi="٤٧" />
      </>,
    ],
  },
  // c4-7…c4-10 · the descent plan (B56, B57)
  ep5_plan: {
    stops: [{x: 1000, y: 620}, {x: 1480, y: 650, s: 0.7}],
    steps: [
      (t) => <>
        <Write at={t(0)} x={1000} y={120} text="بينزلوا مع الطاولة… طابق طابق" size={58} />
        <Tower at={t(0) + 6} x={1000} y={260} step={5}
          rows={levels([['51', 0.5], ['52', 0.5], ['53', 0.5], ['⋮', 0], ['200', 0.5], ['250', 0.5]], undefined, (n) => (n === '⋮' ? undefined : 'ok'))} />
        <Platform at={t(0) + 4} x={1290} y0={220} y1={680} dur={80} />
        <Write at={t(1)} x={1000} y={830} text="كل طابق حصّته" size={66} hi="حصّته" />
      </>,
      (t) => <>
        <Stamp at={t(0)} x={1480} y={1010} text="بالقوّة" size={92} rot={-8} />
        <Write at={t(0) + 8} x={1480} y={1150} text="واللي بيرفض… بيضربوه" size={52} color={C.mist} weight={700} />
        <Tower at={t(1)} x={2000} y={230} step={3} rows={levels([['1', 0], ['2', 0], ['⋮', 0], ['50', 0]], undefined, (n) => (n === '⋮' ? undefined : 'no'))} />
        <Write at={t(1) + 14} x={2000} y={600} text="الخمسين اللي فوق: ولا إشي" size={54} hi="ولا" />
        <Write at={t(2)} x={2000} y={690} text="لأنهم بياكلوا كل يوم" size={46} color={C.mist} weight={700} />
      </>,
    ],
  },
};
