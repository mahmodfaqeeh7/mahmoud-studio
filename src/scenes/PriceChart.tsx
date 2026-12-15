import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';

/**
 * A price line that draws itself (Mahmoud: "when we talk about prices, draw the charts").
 * Points are real, sourced values (see the episode's research/sources.md). The last point (or `focus`) is the orange one.
 * Notes ("تحذير NSA") hang under their point. Works full-screen or on the endless board (Backdrop turns off there).
 */
export type PricePoint = {label: string; value: number; note?: string};
export type PriceChartProps = {title: string; unit?: string; points: PricePoint[]; focus?: number; logo?: string; source?: string};

const W = 1500, H = 560, PADX = 90;

export const PriceChart: React.FC<PriceChartProps> = ({title, unit = '$', points, focus, source}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const n = points.length;
  const fi = focus ?? n - 1;
  const max = Math.max(...points.map((p) => p.value)) * 1.08;
  const min = Math.min(...points.map((p) => p.value)) * 0.55;
  const x = (i: number) => PADX + (i / (n - 1)) * (W - 2 * PADX);
  const y = (v: number) => H - ((v - min) / (max - min)) * H;
  const end = Math.max(30, durationInFrames * 0.65);
  const p = interpolate(f, [8, end], [0, n - 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const k = Math.floor(p), t = p - k;
  const pts = points.slice(0, k + 1).map((q, i) => [x(i), y(q.value)]);
  if (k < n - 1) pts.push([x(k) + (x(k + 1) - x(k)) * t, y(points[k].value) + (y(points[k + 1].value) - y(points[k].value)) * t]);
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join(' ');
  const area = `${d} L${pts[pts.length - 1][0]},${H} L${PADX},${H} Z`;
  const cur = pts[pts.length - 1];
  const curVal = k < n - 1 ? points[k].value + (points[k + 1].value - points[k].value) * t : points[n - 1].value;
  const fmt = (v: number) => `${unit}${Math.round(v).toLocaleString('en-US')}`;
  const down = points[n - 1].value < points[0].value;
  const lineColor = down ? '#E5484D' : C.cobalt;

  return (
    <AbsoluteFill>
      <Backdrop glow={0.3} />
      <div dir="rtl" style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 60, color: C.paper}}>{title}</div>
      <div style={{position: 'absolute', left: (1920 - W) / 2, top: 260, width: W, height: H}}>
        <svg width={W} height={H + 4} style={{overflow: 'visible'}}>
          {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={PADX} x2={W - PADX} y1={H * g} y2={H * g} stroke={`${C.mist}33`} strokeWidth={2} strokeDasharray="8 10" />)}
          <defs><linearGradient id="pc-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={lineColor} stopOpacity={0.35} /><stop offset="1" stopColor={lineColor} stopOpacity={0} /></linearGradient></defs>
          <path d={area} fill="url(#pc-fill)" />
          <path d={d} fill="none" stroke={lineColor} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
          {points.map((q, i) => i <= p + 0.001 && (
            <circle key={i} cx={x(i)} cy={y(q.value)} r={i === fi ? 16 : 10} fill={i === fi ? C.orange : C.paper} />
          ))}
          <circle cx={cur[0]} cy={cur[1]} r={22} fill="none" stroke={C.orange} strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(f / 4)} />
        </svg>
        {/* labels under the axis */}
        {points.map((q, i) => i <= p + 0.001 && (
          <div key={i} style={{position: 'absolute', left: x(i) - 130, top: H + 22, width: 260, textAlign: 'center', direction: 'rtl', fontFamily: F.ar, fontWeight: 700, fontSize: 32, color: C.mist}}>
            {q.label}
            {q.note && <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 30, color: C.orange, marginTop: 6}}>{q.note}</div>}
          </div>
        ))}
        {/* the focus point keeps its own value once the line has passed it */}
        {fi < n - 1 && p >= fi && (
          <div style={{position: 'absolute', left: x(fi) - 150, top: y(points[fi].value) + 26, width: 300, textAlign: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 46, color: C.orange, direction: 'ltr'}}>{fmt(points[fi].value)}</div>
        )}
        {/* value bubble that rides the line */}
        <div style={{position: 'absolute', left: cur[0] - 150, top: cur[1] - 110, width: 300, textAlign: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 54, color: C.orange, direction: 'ltr', textShadow: `0 4px 0 ${C.night}`}}>{fmt(curVal)}</div>
      </div>
      {source && <div style={{position: 'absolute', bottom: 40, right: 60, fontFamily: F.en, fontWeight: 800, fontSize: 22, color: `${C.mist}aa`, direction: 'ltr'}}>{source}</div>}
    </AbsoluteFill>
  );
};
