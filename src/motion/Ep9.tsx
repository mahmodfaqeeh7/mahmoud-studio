// Episode 9 «ليش ما رح تحقق أحلامك في 2027؟»: everything happens on ONE notebook page (the episode's thread is the empty page),
// and between chapters we go back to the same 3D desk (tools/blender/build_desk.py). Timed to the voice with useCue().
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, F} from '../brand';
import {lerp, out, outBack} from './morph';
import {Kinetic, useCue, useKinetic} from './Kinetic';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const go = (f: number, at: number, len = 14, e: (t: number) => number = out) => interpolate(f, [at, at + len], [0, 1], {...cl, easing: e});
const r01 = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const DIR = 'episodes/episode-009-empty-page/visuals';
const PAGE = '#F1E7D0', INK = '#13224A', RULE = '#B5C6DE', PALE = '#C9BFA8', DEEP = '#C75A00';
const Sfx: React.FC<{at: number; src: string; v?: number}> = ({at, src, v = 0.4}) => <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;

// ---------- the page ----------
/** ruled paper that scrolls with the camera (cx, cy = camera position) */
const Paper: React.FC<{cx?: number; cy?: number; margin?: boolean}> = ({cx = 0, cy = 0, margin = true}) => (
  <AbsoluteFill style={{background: PAGE, overflow: 'hidden'}}>
    <AbsoluteFill style={{backgroundImage: `linear-gradient(${RULE} 3px, transparent 3px)`, backgroundSize: '100% 64px', backgroundPosition: `0 ${30 - cy}px`, opacity: 0.75}} />
    {margin && <div style={{position: 'absolute', top: 0, bottom: 0, left: 1800 - cx, width: 5, background: '#E07A5A', opacity: 0.65}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(255,250,236,.55), transparent 55%, rgba(96,62,20,.30) 112%)'}} />
  </AbsoluteFill>
);
/** motion blur only while the camera really moves: 8 times cheaper everywhere else */
const Blur: React.FC<{on: boolean; children: React.ReactNode}> = ({on, children}) => (on ? <CameraMotionBlur shutterAngle={200} samples={7}>{children}</CameraMotionBlur> : <AbsoluteFill>{children}</AbsoluteFill>);
const Say: React.FC<{text: string; x?: number; y: number; w?: number; size?: number; hi?: string; from?: number; wait?: number; color?: string; align?: 'center' | 'right'}> = ({text, x = 960, y, w = 1600, size = 88, hi, from = 6, wait = 90, color = INK, align = 'center'}) => {
  const kin = useKinetic([text], from, wait);
  return <div dir="rtl" style={{position: 'absolute', left: x, top: y, width: w, transform: 'translate(-50%,-50%)', textAlign: align, fontFamily: F.ar, fontWeight: 900, fontSize: size, lineHeight: 1.36, color}}><Kinetic text={text} at={kin?.[0]} hi={hi} box={{lineHeight: 1.15, padding: `0 ${size * 0.2}px ${size * 0.14}px`, borderRadius: 14, boxShadow: `0 ${size * 0.09}px 0 ${DEEP}`}} /></div>;
};
/** plain label inside an svg (numbers and short tags) */
const T: React.FC<{x: number; y: number; s: number; children: React.ReactNode; fill?: string; en?: boolean; o?: number; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, s, children, fill = INK, en, o = 1, anchor = 'middle'}) => <text x={x} y={y} fontSize={s} fontFamily={en ? F.en : F.ar} fontWeight={en ? 800 : 900} fill={fill} opacity={o} textAnchor={anchor} direction={en ? 'ltr' : 'rtl'}>{children}</text>;
/** a pen stroke that draws itself, with a softer second pass so it looks hand made */
const Pen: React.FC<{d: string; e: number; c?: string; w?: number; o?: number}> = ({d, e, c = INK, w = 8, o = 1}) => (e <= 0 ? null : <g opacity={o} fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round"><path d={d} strokeWidth={w} pathLength={1} strokeDasharray={`${e} 2`} /><path d={d} strokeWidth={w * 0.45} opacity={0.45} transform="translate(3 4)" pathLength={1} strokeDasharray={`${e} 2`} /></g>);
const loop = (x: number, y: number, rx: number, ry: number) => `M ${x + rx * 0.25},${y - ry * 1.02} C ${x - rx * 1.05},${y - ry * 1.12} ${x - rx * 1.18},${y + ry * 0.92} ${x - rx * 0.05},${y + ry} C ${x + rx * 1.12},${y + ry * 1.06} ${x + rx * 1.16},${y - ry * 0.72} ${x + rx * 0.1},${y - ry * 1.1}`;
const BODY = 'M -24,0 L -28,-44 C -30,-66 -16,-72 0,-72 C 16,-72 30,-66 28,-44 L 24,0 Z';
const Person: React.FC<{x: number; y: number; s?: number; fill: string; o?: number; ghost?: number}> = ({x, y, s = 1, fill, o = 1, ghost = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {ghost > 0 && <g fill="none" stroke={PALE} strokeWidth={4} strokeDasharray="8 7" opacity={ghost}><circle cx={0} cy={-93} r={16} /><path d={BODY} /></g>}
    {ghost < 1 && <g fill={fill} opacity={1 - ghost} transform={`translate(0 ${ghost * -34})`}><circle cx={0} cy={-93} r={17} /><path d={BODY} /></g>}
  </g>
);
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

// ---------- c0: the hook, one page, one camera, no cuts ----------
const HX = 1920;   // one screen of page per idea
const JAG = (() => { const p: [number, number][] = []; for (let i = 0; i <= 46; i++) p.push([i * 30, 640 - i * 6.2 + (i % 2 ? -1 : 1) * (16 + 46 * r01(i + 3))]); return p; })();
export const Ep9Hook: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig();
  const less = cue('أقل') - 3, p1 = cue('النادي') - 8, gone = cue('اختفوا') - 6, p2 = cue('وتطبيق') - 8, mil = cue('واحد') - 4, stop = cue('بتبطل') - 5, p3 = cue('تاني') - 9, fri = cue('جمعه') - 3, q = cue('المستسلمين') - 5, en = cue("Quitter's") - 4, zoom = cue('تمانيه') - 8, vid = cue('هالفيديو') - 6;
  const pans = [p1, p2, p3], cx = pans.reduce((s, t) => s + HX * go(f, t, 24), 0), moving = pans.some((t) => f > t - 1 && f < t + 20) || (f > zoom && f < zoom + 16);
  const z = 1 + 0.72 * go(f, zoom, 26), drift = 1 + 0.03 * (f / D);
  // screen 1
  const n = Math.round(interpolate(f, [less, less + 26], [100, 4], {...cl, easing: out}));
  const keep = new Set([27, 52, 71]);
  // screen 2: three measured points only
  const X = (m: number) => HX + 330 + m * 108, Y = (v: number) => 800 - v * 5.0, seg1 = go(f, gone, 26), seg2 = go(f, gone + 24, 16);
  const line2 = `M ${X(0)},${Y(100)} L ${lerp(X(0), X(3), seg1)},${lerp(Y(100), Y(37), seg1)}${seg2 > 0 ? ` L ${lerp(X(3), X(12), seg2)},${lerp(Y(37), Y(3.5), seg2)}` : ''}`;
  // screen 3
  const run = go(f, p2 + 6, Math.max(30, stop - p2 - 6), (t) => t), drop = go(f, stop, 14), bx = 2 * HX + 200, k = Math.max(1, Math.floor(run * 46)), last = JAG[k];
  const jag = JAG.slice(0, k + 1).map(([x, y], i) => `${i ? 'L' : 'M'} ${bx + x},${y}`).join(' ') + (drop > 0 ? ` L ${bx + last[0] + 60 * drop},${lerp(last[1], 770, drop)}` : '');
  // screen 4: January 2027 (the 1st is a Friday), week starts on Sunday, right to left
  const cell = (d: number) => { const w = (d + 4) % 7, r = Math.floor((d + 4) / 7); return [3 * HX + 1380 - w * 140, 424 + r * 78]; };
  const [ex, ey] = cell(8);
  return (
    <AbsoluteFill>
      <Blur on={moving}>
        <AbsoluteFill style={{transform: `translate(${(960 - ex + 3 * HX) * go(f, zoom, 26)}px, ${(500 - ey) * go(f, zoom, 26)}px) scale(${z * drift})`, transformOrigin: `${ex - 3 * HX}px ${ey + 25}px`}}>
          <div style={{position: 'absolute', inset: '-60% -60%'}}><Paper cx={cx} margin={false} /></div>
          <svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}><g transform={`translate(${-cx} 0)`}>
            {f < p1 + 26 && <g>
              {Array.from({length: 100}, (_, i) => { const c = i % 20, r = Math.floor(i / 20), e = go(f, -16 + c * 1.0 + r * 1.4, 13, outBack), g = keep.has(i) ? 0 : go(f, less + r01(i) * 22, 10); return <Person key={i} x={143 + c * 86} y={428 + r * 106 - (1 - e) * 260} s={0.86 + (keep.has(i) ? 0.16 * go(f, less + 24, 12, outBack) : 0)} fill={keep.has(i) && f > less + 16 ? C.orange : INK} o={Math.min(1, e * 2)} ghost={g} />; })}
              <T x={f < less ? 960 : 780} y={262} s={190} en fill={f > less + 14 ? C.orange : INK}>{n}</T><T x={1130} y={250} s={92} o={go(f, less + 8, 10)}>أقل من</T>
            </g>}
            {f > p1 - 2 && f < p2 + 26 && <g>
              <T x={HX + 960} y={170} s={84}>نادي بالبرازيل</T><T x={HX + 960} y={236} s={44} fill="#6B6F7E" o={go(f, cue('خمس') - 4, 10)}>5,240 مشترك · الباحثين تابعوهم سنين</T>
              <Pen d={`M ${X(0)},300 L ${X(0)},800 L ${X(12) + 60},800`} e={go(f, p1 + 12, 18)} w={6} c="#6B6F7E" />
              {[0, 3, 6, 9, 12].map((m) => <T key={m} x={X(m)} y={862} s={38} en fill="#6B6F7E" o={go(f, p1 + 18 + m, 8)}>{m}</T>)}<T x={X(12) + 130} y={862} s={36} fill="#6B6F7E" o={go(f, p1 + 28, 8)}>شهر</T>
              <path d={line2} fill="none" stroke={C.orange} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" opacity={go(f, gone - 4, 6)} />
              {[[0, 100, '100', gone - 4], [3, 37, '37', gone + 18], [12, 3.5, '4>', gone + 36]].map(([m, v, t, a]) => { const e = go(f, a as number, 10, outBack); return <g key={m as number} transform={`translate(${X(m as number)} ${Y(v as number)}) scale(${e})`}><circle r={18} fill={INK} /><T x={m === 0 ? 100 : 60} y={m === 0 ? 16 : -34} s={62} en>{m === 12 ? '<4' : t}</T></g>; })}
              <T x={X(3) + 330} y={Y(66)} s={78} fill={C.orange} o={go(f, gone + 12, 10)}>63% اختفوا</T><T x={HX + 1010} y={600} s={250} en fill={C.orange} o={go(f, cue('خمس') - 6, 6) * (1 - go(f, gone - 10, 8))}>{fmt(5240 * go(f, cue('خمس') - 6, 26))}</T>
            </g>}
            {f > p2 - 2 && f < p3 + 26 && <g>
              <T x={2 * HX + 960} y={180} s={86}>سترافا</T>
              <T x={2 * HX + 960} y={300} s={110} en fill={C.orange} o={go(f, mil - 4, 8)}>{fmt(31500000 * go(f, mil, 44))}</T><T x={2 * HX + 960} y={362} s={44} fill="#6B6F7E" o={go(f, mil + 10, 10)}>نشاط رياضي بشهر واحد</T>
              <path d={jag} fill="none" stroke={drop > 0.05 ? C.orange : INK} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
              <circle cx={bx + last[0] + 60 * drop} cy={lerp(last[1], 770, drop)} r={18} fill={C.orange} opacity={run > 0 ? 1 : 0} />
              <Pen d={loop(bx + last[0] + 48, 700, 100, 130)} e={go(f, stop + 12, 16)} c={C.orange} w={11} /><T x={bx + last[0] - 190} y={800} s={64} o={go(f, stop + 16, 10)}>هون بطّلوا</T>
            </g>}
            {f > p3 - 2 && <g>
              <rect x={3 * HX + 470} y={230} width={980} height={640} rx={22} fill="#0B1530" opacity={0.22} transform="translate(10 14)" /><rect x={3 * HX + 470} y={230} width={980} height={640} rx={22} fill="#FBF6EA" /><path d={`M ${3 * HX + 470},340 L ${3 * HX + 470},252 Q ${3 * HX + 470},230 ${3 * HX + 492},230 L ${3 * HX + 1428},230 Q ${3 * HX + 1450},230 ${3 * HX + 1450},252 L ${3 * HX + 1450},340 Z`} fill={INK} />
              <T x={3 * HX + 960} y={308} s={64} fill={PAGE}>كانون الثاني 2027</T>
              {['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'].map((d, i) => <T key={d} x={3 * HX + 1380 - i * 140} y={388} s={32} fill={i === 5 ? DEEP : '#6B6F7E'}>{d}</T>)}
              {Array.from({length: 31}, (_, i) => { const [x, y] = cell(i + 1), e = go(f, p3 + 12 + i * 0.6, 9, outBack), on = i === 7; return <g key={i}>{on && <rect x={x - 58} y={y - 8} width={116} height={70} rx={14} fill={C.orange} transform={`translate(${x} ${y + 25}) scale(${go(f, fri + 8, 11, outBack)}) translate(${-x} ${-y - 25})`} />}<T x={x} y={y + 44} s={52 * Math.max(0.01, e)} en fill={i + 1 < 8 ? '#9AA0AE' : INK}>{i + 1}</T></g>; })}
              <Pen d={loop(ex, ey + 25, 88, 54)} e={go(f, fri + 14, 14) * (1 - go(f, zoom, 8))} c={INK} w={8} />
              <g transform={`translate(${ex} ${ey + 25}) scale(${go(f, vid, 12, outBack)})`}><circle r={46} fill={INK} /><path d="M -14,-22 L 24,0 L -14,22 Z" fill={C.orange} stroke={C.orange} strokeWidth={6} strokeLinejoin="round" /></g>
            </g>}
          </g></svg>
        </AbsoluteFill>
      </Blur>
      {f > q - 4 && f < zoom + 4 && <div style={{opacity: 1 - go(f, zoom - 6, 8)}}><Say text="يوم المستسلمين" y={128} size={112} from={q - 10} wait={12} hi="المستسلمين" /><div style={{position: 'absolute', left: 1490, width: 400, top: 470, textAlign: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 88, lineHeight: 1.1, transform: 'rotate(-5deg)', color: INK, opacity: go(f, en, 8)}}>Quitter&rsquo;s Day</div></div>}
      <Sfx at={2} src="pop_low" v={0.35} /><Sfx at={less} src="whoosh_soft" v={0.6} />{pans.map((t) => <Sfx key={t} at={t} src="whoosh_soft" v={0.5} />)}<Sfx at={gone} src="tape" v={0.3} /><Sfx at={stop} src="pop_low" v={0.6} /><Sfx at={fri + 8} src="paper_slap" v={0.5} /><Sfx at={vid} src="click" v={0.6} />
    </AbsoluteFill>
  );
};

// ---------- c1: the gym ----------
/** January against an ordinary month, then the contract «سنة، أوفر» */
export const Ep9Gym: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), jan = cue('اتناعش') - 5, usual = cue('العادي') - 6, c = cue('اشتراك') - 10, yr = cue('سنه') - 3, sure = cue('ناوي') - 4;
  const up = go(f, c, 18, outBack), H = (i: number) => (i ? lerp(250, 258, r01(i)) : 372), tick = go(f, yr, 8), no = cue('لا') - 3;
  return (
    <AbsoluteFill><Paper />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g opacity={1 - 0.75 * go(f, c, 12)}>
          <Pen d="M 230,770 L 1690,770" e={go(f, 4, 18)} w={7} />
          {Array.from({length: 12}, (_, i) => { const x = 300 + i * 120, on = i ? go(f, usual - 20 + i * 2, 12, outBack) : go(f, jan - 4, 14, outBack), h = H(i) * on; return <g key={i}><rect x={x - 38} y={770 - h} width={76} height={Math.max(0, h)} rx={8} fill={i ? '#8FA0BF' : C.orange} /><T x={x} y={826} s={40} en fill="#6B6F7E" o={go(f, 8 + i, 8)}>{i + 1}</T></g>; })}
          <T x={300} y={770 - 372 - 30} s={92} en fill={DEEP} o={go(f, jan + 6, 8)}>12%</T><T x={1000} y={450} s={54} fill="#5B6680" o={go(f, usual + 6, 10)}>الشهر العادي: حوالي 8%</T>
        </g>
      </svg>
      {f < c + 6 && <div style={{opacity: 1 - go(f, c - 2, 8)}}><Say text="المشتركين الجداد كل شهر" y={170} size={84} hi="الجداد" /></div>}
      {up > 0 && <div dir="rtl" style={{position: 'absolute', left: 960, top: 500, width: 900, height: 700, transform: `translate(-50%,-50%) translateY(${(1 - up) * 900}px) rotate(${lerp(9, -2.5, up)}deg)`, background: '#FFFDF6', borderRadius: 18, boxShadow: '12px 18px 0 rgba(11,21,48,.24)', fontFamily: F.ar, color: INK, padding: '44px 64px'}}>
        <div style={{fontSize: 66, fontWeight: 900, borderBottom: `6px solid ${INK}`, paddingBottom: 12}}>عقد اشتراك · النادي</div>
        {[['شهر', '', no], ['سنة', 'أوفر!', yr]].map(([t, s, a], i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 30, marginTop: 30, fontSize: 78, fontWeight: 900, opacity: i ? 1 : 1 - 0.6 * go(f, a as number, 8)}}><svg width={86} height={86} viewBox="0 0 86 86"><rect x={7} y={7} width={72} height={72} rx={12} fill="none" stroke={INK} strokeWidth={7} />{i === 1 && <path d="M 18,44 L 38,64 L 74,12" fill="none" stroke={C.orange} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${tick} 2`} opacity={tick > 0 ? 1 : 0} />}</svg><span style={{textDecoration: !i && f > (a as number) + 4 ? 'line-through' : 'none'}}>{t}</span>{s && <span style={{fontSize: 44, background: C.orange, borderRadius: 10, padding: '0 18px 8px', transform: `scale(${go(f, yr + 12, 10, outBack)})`}}>{s}</span>}</div>)}
        <div style={{marginTop: 44, fontSize: 42, fontWeight: 700, color: '#6B6F7E'}}>التوقيع:</div>
        <svg width={420} height={110} style={{position: 'absolute', left: 90, bottom: 50, overflow: 'visible'}}><Pen d="M 10,70 C 40,-10 70,20 62,70 C 58,96 92,90 112,56 C 128,30 150,40 146,70 C 144,92 176,88 196,60 C 230,14 250,60 236,78 C 300,84 340,70 400,40" e={go(f, sure - 26, 26, (t) => t)} w={7} c="#1C48B8" /></svg>
        <div style={{position: 'absolute', left: 70, top: 262, fontSize: 124, fontWeight: 900, lineHeight: 1.1, color: DEEP, border: `10px solid ${DEEP}`, borderRadius: 18, padding: '0 34px 18px', opacity: go(f, sure, 4), transform: `rotate(-12deg) scale(${lerp(2.1, 1, go(f, sure, 7))})`}}>ناوي</div>
      </div>}
      <Sfx at={jan} src="pop" /><Sfx at={c} src="paper_slap" v={0.5} /><Sfx at={yr} src="click" v={0.6} /><Sfx at={sure} src="paper_slap" v={0.8} />
    </AbsoluteFill>
  );
};
const Bell: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}><rect x={-62} y={-9} width={124} height={18} rx={8} fill={INK} />{[-1, 1].map((k) => <g key={k}><rect x={k * 48 - 13} y={-46} width={26} height={92} rx={9} fill={C.orange} /><rect x={k * 72 - 9} y={-32} width={18} height={64} rx={7} fill={DEEP} /></g>)}</g>;
/** three visits a week planned, two, then one: the dumbbells drop off the week */
export const Ep9Visits: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), plan = cue('تلات') - 4, two = cue('مرتين') - 4, one = cue('مره', 1) - 4, wk = cue('اول') - 4, end = cue('وباخر') - 4;
  const days = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'], bells: [number, number][] = [[1, one], [3, 1e6], [5, two]], n = f < two + 6 ? 3 : f < one + 6 ? 2 : 1, hit = f < two + 6 ? plan : f < one + 6 ? two + 6 : one + 6;
  const tag = f < wk ? 'الخطة' : f < end ? 'أول أسبوع' : 'آخر الشهر التاني', ta = f < wk ? 12 : f < end ? wk : end;
  return (
    <AbsoluteFill><Paper />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {days.map((d, i) => { const x = 1590 - i * 210, e = go(f, 4 + i * 2, 12, outBack); return <g key={d} transform={`translate(${x} 660) scale(${e})`}><rect x={-90} y={-110} width={180} height={220} rx={18} fill="#FFFDF6" stroke={INK} strokeWidth={6} /><rect x={-90} y={-110} width={180} height={58} rx={16} fill={INK} /><T x={0} y={-68} s={36} fill={PAGE}>{d}</T></g>; })}
        {bells.map(([d, off], i) => { const a = go(f, plan + i * 5, 12, outBack), t = Math.max(0, f - off - 2); return a > 0 && <Bell key={d} x={1590 - d * 210 + t * 3} y={690 - (1 - a) * 420 - t * 7 + t * t * 0.95} rot={t * 7 - 12} s={0.98 * a} />; })}
        <g transform={`translate(${340} ${300}) scale(${1 + 0.28 * (1 - go(f, hit, 12))})`}><T x={0} y={84} s={250} en fill={C.orange} o={go(f, plan, 6)}>{n}</T></g>
        <T x={720} y={330} s={96} o={go(f, cue('كم') - 4, 8) * (1 - go(f, plan - 4, 6))}>كم مرة؟</T><T x={720} y={330} s={72} o={go(f, plan + 8, 8)}>{n === 3 ? 'مرات بالأسبوع' : n === 2 ? 'مرتين بس' : 'مرة وحدة'}</T>
      </svg>
      <div dir="rtl" style={{position: 'absolute', right: 150, top: 205, fontFamily: F.ar, fontWeight: 900, fontSize: 92, color: n < 3 || f > wk ? INK : INK, background: C.orange, borderRadius: 14, padding: '0 34px 16px', transform: `translateX(${(1 - go(f, ta, 12)) * 60}px)`, opacity: go(f, ta, 6), boxShadow: `0 9px 0 ${DEEP}`, lineHeight: 1.2}}>{tag}</div>
      <Sfx at={plan} src="pop_low" v={0.6} /><Sfx at={plan + 5} src="pop_low" v={0.5} /><Sfx at={plan + 10} src="pop_low" v={0.5} /><Sfx at={two + 20} src="paper_slap" v={0.6} /><Sfx at={one + 20} src="paper_slap" v={0.6} />
    </AbsoluteFill>
  );
};
/** $70 a month for four visits, then the card that keeps paying after the last one */
export const Ep9Swipe: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), pay = cue('سبعين') - 5, four = cue('اربع') - 4, each = cue('عالمره') - 4, cheap = cue('ارخصلهم') - 4, b = cue('ضلت') - 12, last = cue('شهرين') - 4, why = cue('ليش') - 8, adm = cue('تعترف') - 5, sure = cue('ناوي') - 5;
  const pB = go(f, b, 16), pC = go(f, why, 14), at = [3, 9, 17, 26];
  return (
    <AbsoluteFill><Paper />
      {pB < 1 && <AbsoluteFill style={{transform: `translateX(${pB * 1920}px)`}}><svg width={1920} height={1080}>
        {Array.from({length: 30}, (_, i) => { const x = 1650 - (i % 10) * 92, y = 330 + Math.floor(i / 10) * 118, e = go(f, 4 + i * 0.7, 9, outBack), k = at.indexOf(i), on = k >= 0 ? go(f, four + k * 5, 9, outBack) : 0; return <g key={i} transform={`translate(${x} ${y}) scale(${e})`}><circle r={36} fill="#FFFDF6" stroke={on > 0 ? DEEP : '#9AA5BD'} strokeWidth={5} />{on > 0 && <circle r={36 * on} fill={C.orange} />}{on > 0.5 && <path d="M -15,2 L -3,15 L 18,-13" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}</g>; })}
        <T x={1236} y={222} s={64}>شهر كامل</T><T x={1236} y={742} s={92} fill={DEEP} o={go(f, four + 16, 8)}>4 زيارات وشوي</T>
        <g transform={`translate(420 ${430}) rotate(-6) scale(${go(f, pay, 11, outBack)})`}><rect x={-250} y={-150} width={500} height={250} rx={26} fill={INK} /><T x={0} y={30} s={150} en fill={C.orange}>$70+</T><T x={0} y={82} s={40} fill={PAGE}>كل شهر</T></g>
        <g opacity={go(f, each, 8)}><T x={420} y={680} s={64}>يعني الزيارة بـ 17$</T><g transform={`scale(${1})`} opacity={go(f, cheap, 6)}><T x={420} y={790} s={80} fill={DEEP}>عالمرة؟ 10$</T></g></g>
      </svg></AbsoluteFill>}
      {pB > 0 && <AbsoluteFill style={{transform: `translateX(${(pB - 1) * 1920}px)`}}><svg width={1920} height={1080}>
        <g opacity={1 - pC}><Pen d="M 1700,640 L 220,640" e={go(f, b + 8, 26)} w={7} />
          <circle cx={1500} cy={640} r={26} fill={INK} opacity={go(f, b + 12, 8)} /><T x={1500} y={740} s={56} o={go(f, b + 12, 8)}>آخر زيارة</T>
          {[0, 1].map((i) => { const x = 1060 - i * 440, a = last - 8 + i * 14, e = go(f, a, 11, outBack), t = Math.max(0, f - a - 16); return <g key={i} opacity={e}><circle cx={x} cy={640} r={18} fill="none" stroke={INK} strokeWidth={7} strokeDasharray="8 8" /><T x={x} y={740} s={50} fill="#6B6F7E">{i ? 'كمان شهر' : 'بعد شهر'}</T><g transform={`translate(${x} ${470 + Math.sin(t / 9) * 10}) scale(${e})`}><circle r={78} fill={C.orange} stroke={DEEP} strokeWidth={10} /><T x={0} y={22} s={62} en>$70</T></g></g>; })}
          <T x={960} y={250} s={86} o={go(f, b + 10, 10)}>ولسا بيدفعوا</T></g>
      </svg></AbsoluteFill>}
      {pC > 0 && <><div style={{position: 'absolute', left: 960, top: 560, width: 760, height: 450, transform: `translate(-50%,-50%) translateY(${(1 - pC) * 700}px) rotate(-4deg)`, borderRadius: 34, background: `linear-gradient(135deg, ${INK}, #21418F)`, boxShadow: '12px 18px 0 rgba(11,21,48,.25)'}} dir="rtl">
          <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 60, color: PAGE, padding: '34px 48px'}}>عضوية سنوية</div><div style={{position: 'absolute', right: 48, bottom: 44, width: 92, height: 68, borderRadius: 12, background: '#D9B45A'}} />
          <div style={{position: 'absolute', left: 80, top: 150, fontFamily: F.ar, fontWeight: 900, fontSize: 170, lineHeight: 1.05, color: C.orange, border: `14px solid ${C.orange}`, borderRadius: 24, padding: '0 46px 34px', opacity: go(f, sure, 4), transform: `rotate(-7deg) scale(${lerp(2, 1, go(f, sure, 7))})`}}>ناوي</div></div>
        <Say text="الإلغاء معناته تعترف" y={185} size={104} from={cue('الالغاء') - 4} hi="تعترف" /></>}
      <Sfx at={pay} src="pop" />{at.map((_, i) => <Sfx key={i} at={four + i * 5} src="click" v={0.5} />)}<Sfx at={b} src="whoosh_soft" /><Sfx at={last - 8} src="pop_low" v={0.5} /><Sfx at={last + 6} src="pop_low" v={0.5} /><Sfx at={why} src="paper_slap" v={0.4} /><Sfx at={adm} src="pop_low" v={0.4} /><Sfx at={sure} src="paper_slap" v={0.9} />
    </AbsoluteFill>
  );
};
/** the hook's line again: after the drop, two roads */
export const Ep9Fork: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), face = cue('وجه') - 6, cross = cue('قطع') - 6, june = cue('سته') - 5, plus = cue('اعلى') - 4;
  const e = go(f, 2, 26), a = go(f, cross, Math.max(24, june - cross), (t) => t), px = 760, py = 560;
  const jag = JAG.slice(26).map(([x, y], i) => `${i ? 'L' : 'M'} ${160 + i * 30},${y + 120}`).join(' ');
  return (
    <AbsoluteFill><Paper />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Pen d={jag} e={e} w={12} /><path d={`M 760,${JAG[46][1] + 120} L 1000,800 L 1560,830`} fill="none" stroke="#8C95A8" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${go(f, 24, 20)} 2`} opacity={f > 24 ? 1 : 0} />
        <Pen d={loop(px, py - 90, 84, 92)} e={go(f, 18, 16)} c={C.orange} w={11} /><T x={px} y={300} s={54} o={go(f, 28, 10)}>يوم المستسلمين</T><T x={1390} y={778} s={50} fill="#7A8294" o={go(f, 40, 10)}>اللي وقّفوا</T>
        <path d={`M 760,${JAG[46][1] + 120} C 900,520 960,560 1080,470 S 1340,420 1600,250`} fill="none" stroke={C.orange} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={`${a} 2`} opacity={a > 0 ? 1 : 0} />
        <g transform={`translate(1600 250) scale(${go(f, june, 11, outBack)})`}><rect x={-5} y={-130} width={10} height={130} fill={INK} /><path d="M 5,-130 L 170,-130 L 140,-92 L 170,-54 L 5,-54 Z" fill={INK} /><T x={78} y={-76} s={44} fill={PAGE}>شهر 6</T></g>
        <g transform={`translate(1230 ${660}) scale(${go(f, plus, 10, outBack)})`}><T x={0} y={0} s={190} en fill={DEEP}>+21%</T></g>
      </svg>
      {f > face - 6 && f < cross + 8 && <div style={{opacity: 1 - go(f, cross, 8)}}><Say text="الرقم إله وجه تاني" x={1330} y={470} w={900} size={100} from={cue('الرقم') - 4} hi="وجه تاني" /></div>}
      <Sfx at={18} src="pop_low" v={0.4} /><Sfx at={cross} src="whoosh_soft" /><Sfx at={june} src="pop" /><Sfx at={plus} src="pop_hi" v={0.6} />
    </AbsoluteFill>
  );
};
/** 46 against 4: the same little people as the hook */
export const Ep9Stay: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('سته') - 4, b = cue('اربعه') - 4, first = cue('اللي') - 4, second = cue('اللي', 1) - 4;
  const Col = ({x, n, at, title, on}: {x: number; n: number; at: number; title: string; on: number}) => <g opacity={go(f, on, 10)}><T x={x} y={212} s={60}>{title}</T>{Array.from({length: 100}, (_, i) => { const e = go(f, on + (i % 10) + Math.floor(i / 10) * 1.2, 10, outBack), k = i < n, g = go(f, at + i * (n > 9 ? 0.5 : 4), 8); return <Person key={i} x={x - 324 + (i % 10) * 72} y={318 + Math.floor(i / 10) * 60} s={0.43 * e} fill={k && g > 0.4 ? C.orange : '#9AA5BD'} />; })}<T x={x} y={1000 - 90} s={1} >{''}</T></g>;
  const big = (x: number, at: number, t: string) => <g transform={`translate(${x} 590) scale(${go(f, at + 14, 11, outBack)}) rotate(-5)`}><rect x={-190} y={-120} width={380} height={210} rx={28} fill={INK} /><T x={0} y={38} s={150} en fill={C.orange}>{t}</T></g>;
  return (
    <AbsoluteFill><Paper margin={false} />
      <svg width={1920} height={1080} style={{position: 'absolute'}}><Pen d="M 960,170 L 960,880" e={go(f, 4, 18)} w={5} c="#9AA5BD" /><Col x={1430} n={46} at={a} title="أخدوا قرار براس السنة" on={first} /><Col x={490} n={4} at={b} title="بس كان بدهم يتغيّروا" on={second} />{big(1430, a, '46%')}{big(490, b, '4%')}</svg>
      <Sfx at={a + 14} src="pop" /><Sfx at={b + 14} src="pop_low" v={0.6} />
    </AbsoluteFill>
  );
};
/** the excuses are calendar pages: each one is torn off for the next */
export const Ep9Excuses: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), it: [string, string, number][] = [['8:00', 'عالتمانية', 4], ['الأحد', 'ببلّش', cue('الاحد') - 4], ['1', 'أول الشهر', cue('الشهر') - 8], ['بعد رمضان', 'ببلّش', cue('رمضان') - 8], ['2027', 'سنة جديدة', cue('جديده') - 8]];
  return (
    <AbsoluteFill><Paper />
      <div style={{position: 'absolute', left: 960, top: 480, transform: 'translate(-50%,-50%)', width: 760, height: 700}}>
        {it.map(([big, small, a], i) => { const nx = it[i + 1]?.[2] ?? 1e6, t = Math.max(0, f - nx), e = go(f, nx, 26, (x) => x * x); if (t > 28 || (i > 0 && f < a - 1)) return null; return <div key={i} dir="rtl" style={{position: 'absolute', inset: 0, zIndex: 10 - i, background: i === 4 ? C.orange : '#FFFDF6', borderRadius: 20, boxShadow: '10px 16px 0 rgba(11,21,48,.22)', transformOrigin: '10% 0%', transform: `translate(${-e * 700}px, ${e * 760}px) rotate(${-e * 52}deg)`, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, color: INK}}>
          <div style={{height: 104, background: INK, borderRadius: '20px 20px 0 0', display: 'flex', justifyContent: 'space-around', alignItems: 'center'}}>{[0, 1, 2, 3].map((k) => <span key={k} style={{width: 34, height: 34, borderRadius: 40, background: PAGE}} />)}</div>
          <div style={{fontSize: big.length > 6 ? 132 : 230, lineHeight: '350px', marginTop: 10, direction: /[0-9]/.test(big) ? 'ltr' : 'rtl'}}>{big}</div><div style={{fontSize: 78, color: i === 4 ? INK : DEEP}}>{small}</div></div>; })}
      </div>
      {it.slice(1).map(([, , a], i) => <Sfx key={i} at={a} src="paper_rip" v={0.45} />)}
    </AbsoluteFill>
  );
};
/** last year's list, with this year's date */
export const Ep9Notes: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), open = 5, same = cue('نفس') - 4, date = cue('بتاريخ') - 4, items = ['نادي', 'إنجليزي', 'أوفّر مصاري', 'المشروع'], up = go(f, open, 16, outBack), y = f < date + 5 ? '2026' : '2027', flip = Math.abs(Math.cos(Math.PI * go(f, date, 10)));
  return (
    <AbsoluteFill><Paper />
      <div dir="rtl" style={{position: 'absolute', left: 560, top: 465, width: 520, height: 760, transform: `translate(-50%,-50%) translateY(${(1 - up) * 1000}px) rotate(${lerp(12, -3, up)}deg)`, borderRadius: 64, background: '#0A1126', padding: 20, boxShadow: '14px 20px 0 rgba(11,21,48,.24)', fontFamily: F.ar}}>
        <div style={{height: '100%', borderRadius: 48, background: '#FFFDF6', padding: '34px 40px', color: INK}}><div style={{fontSize: 40, fontWeight: 700, color: '#7A8294'}}>ملاحظات</div>
          <div style={{fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap'}}>قائمة <span style={{display: 'inline-block', direction: 'ltr', background: f > date + 4 ? C.orange : 'transparent', borderRadius: 12, padding: '0 14px', transform: `scaleY(${flip})`}}>{y}</span></div>
          {items.map((t, i) => <div key={t} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 14, fontSize: 52, fontWeight: 800, opacity: go(f, open + 12 + i * 4, 8)}}><span style={{width: 40, height: 40, borderRadius: 40, border: `6px solid ${INK}`, flex: 'none'}} />{t}</div>)}</div></div>
      <Say text="نفس القائمة… بس بتاريخ جديد" x={1330} y={460} w={900} size={118} from={same - 2} wait={60} hi="بتاريخ جديد" />
      <Sfx at={open} src="whoosh_soft" /><Sfx at={date} src="click" v={0.6} />
    </AbsoluteFill>
  );
};
const AXE = 'M -14,190 L -6,-60 L 14,-60 L 22,190 Z', BLADE = 'M -10,-100 L 96,-128 C 130,-90 130,-40 96,-4 L -10,-34 Z';
/** the Babylonian who is still waiting for his axe */
export const Ep9Axe: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), y = cue('اربع') - 4, back = cue('الاغراض') - 6, w = cue('الفاس') - 6, still = cue('مستني') - 4, n = 4000 * go(f, y, 26);
  return (
    <AbsoluteFill><Paper />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g transform={`translate(520 520) rotate(-3) scale(${go(f, 4, 14, outBack)})`}><path d="M -290,-300 C -200,-330 180,-326 280,-296 C 318,-180 312,190 284,304 C 170,334 -190,330 -286,300 C -318,170 -316,-190 -290,-300 Z" fill="#B98552" /><path d="M -270,-280 C -190,-306 170,-304 260,-276 C 292,-170 288,180 262,282 C 160,308 -180,306 -266,280 C -294,160 -292,-180 -270,-280 Z" fill="#CC9A64" />
          {Array.from({length: 42}, (_, i) => { const c = i % 7, r = Math.floor(i / 7); return <path key={i} d="M 0,0 L 26,-9 L 26,9 Z M 26,-3 L 48,-3 L 48,3 L 26,3 Z" fill="#6E4522" transform={`translate(${-226 + c * 68} ${-220 + r * 44}) rotate(${[0, 90, 0, 45][Math.floor(r01(i) * 4)]})`} opacity={go(f, 10 + i * 0.8, 6)} />; })}
          <g transform="translate(0 150) scale(.62)" opacity={go(f, back, 12)}><path d={AXE} fill="#6E4522" /><path d={BLADE} fill="#6E4522" /></g></g>
        <T x={1310} y={330} s={210} en fill={DEEP} o={go(f, y, 6)}>{fmt(n)}</T><T x={1310} y={430} s={76} o={go(f, y + 10, 8)}>سنة</T>
        {f > w - 2 && <g transform={`translate(1330 ${690}) rotate(${Math.sin((f - w) / 7) * 9 + 18}) scale(${1.15 * go(f, w, 12, outBack)})`}><path d={AXE} fill="#8A5A2C" /><path d={BLADE} fill={INK} /></g>}
      </svg>
      {f > still - 8 && <Say text="ولسا مستني الفاس" x={1310} y={545} w={1000} size={92} from={still - 2} wait={40} hi="الفاس" />}
      <Sfx at={4} src="paper_slap" v={0.4} /><Sfx at={w} src="pop" v={0.6} />
    </AbsoluteFill>
  );
};
/** a sentence written on the page */
export const PageCard: React.FC<{line: string; highlight?: string; sub?: string; push?: boolean}> = ({line, highlight, sub}) => {
  const f = useCurrentFrame(), n = line.length, size = n <= 18 ? 168 : n <= 32 ? 132 : 104;
  return <AbsoluteFill><AbsoluteFill style={{transform: `scale(${1 + f * 0.00016})`}}><Paper /></AbsoluteFill><Say text={line} y={sub ? 420 : 470} size={size} hi={highlight} w={1560} />{sub && <Say text={sub} y={690} size={62} from={30} w={1400} color="#4A5677" />}</AbsoluteFill>;
};

/** c1-17: his own first episode: the bad sound, the hidden video, and the reason you hear him now */
export const Ep9First: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), v = cue('حلقه') - 6, bad = cue('سيء') - 6, hide = cue('خبيتها') - 6, say = cue('لو') - 4, up = go(f, v, 15, outBack), h = go(f, hide, 12), s = go(f, say - 6, 16);
  return (
    <AbsoluteFill><Paper />
      {f < v + 6 && <div style={{opacity: 1 - go(f, v - 2, 8)}}><Say text="وأنا مش أحسن منك" y={460} size={150} hi="منك" /></div>}
      {up > 0 && <div dir="rtl" style={{position: 'absolute', left: lerp(960, 520, s), top: 470, width: 940, height: 600, transform: `translate(-50%,-50%) translateY(${(1 - up) * 800}px) rotate(${lerp(-2, -5, s)}deg) scale(${lerp(1, 0.72, s)})`, borderRadius: 34, background: `linear-gradient(140deg, ${INK}, #0A1230)`, boxShadow: '14px 20px 0 rgba(11,21,48,.25)', fontFamily: F.ar, color: PAGE, overflow: 'hidden'}}>
        <div style={{padding: '34px 48px', fontSize: 70, fontWeight: 900, opacity: 1 - 0.7 * h}}>الحلقة الأولى</div>
        <svg width={940} height={600} style={{position: 'absolute', inset: 0, opacity: 1 - 0.75 * h}}>{Array.from({length: 38}, (_, i) => { const b = go(f, bad, 6), a = 34 + 90 * Math.abs(Math.sin(i * 0.55 + f / 9)), n = 30 + 260 * r01(i * 7 + Math.floor(f / 2)), hh = lerp(a, n, b); return <rect key={i} x={74 + i * 21} y={330 - hh / 2} width={12} height={hh} rx={6} fill={b > 0.5 ? C.orange : '#8FA0BF'} />; })}<rect x={60} y={530} width={820} height={12} rx={6} fill="#33446F" /><rect x={60} y={530} width={Math.min(820, Math.max(0, f - v) * 4)} height={12} rx={6} fill={C.orange} /></svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, fontSize: 130, fontWeight: 900, transform: `scale(${lerp(1.7, 1, h)})`, opacity: h}}><svg width={120} height={150} viewBox="0 0 120 150"><path d="M 30,70 L 30,44 C 30,4 90,4 90,44 L 90,70" fill="none" stroke={C.orange} strokeWidth={15} /><rect x={10} y={66} width={100} height={78} rx={14} fill={C.orange} /></svg><span style={{lineHeight: 1.2, marginTop: -24}}>خاص</span></div></div>}
      {s > 0 && <Say text="لو استنيت كل إشي يزبط… ما كنت بتسمعني هسا" x={1310} y={460} w={860} size={96} from={say} wait={40} hi="بتسمعني" />}
      <Sfx at={v} src="whoosh_soft" /><Sfx at={bad} src="tape" v={0.4} /><Sfx at={hide} src="paper_slap" v={0.7} />
    </AbsoluteFill>
  );
};

// ---------- the desk ----------
const Plate: React.FC<{s: string; o?: number}> = ({s, o = 1}) => <Img src={staticFile(`${DIR}/desk_${s}.jpg`)} style={{position: 'absolute', width: '100%', height: '100%', opacity: o}} />;
/** same camera every time. `states`: [plate, word that switches to it]. `focus`: [word, x, y, zoom] moves the look around the desk */
export const Ep9Desk: React.FC<{states: [string, string?][]; line?: string; highlight?: string; from?: string; focus?: [string, number, number, number][]; write?: string}> = ({states, line, highlight, from, focus = [], write}) => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig();
  let x = 960, y = 500, z = 1.02 + 0.03 * (f / D); for (const [w, a, b, k] of focus) { const e = go(f, cue(w) - 8, 24); x = lerp(x, a, e); y = lerp(y, b, e); z = lerp(z, k, e); }
  const tx = Math.min(0, Math.max(1920 * (1 - z), 960 - x * z)), ty = Math.min(0, Math.max(1080 * (1 - z), 500 - y * z));
  const sw = states.slice(1).map(([, w]) => cue(w!) - 3), wr = write ? cue(write) - 4 : 0;
  return (
    <AbsoluteFill style={{background: '#050913', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '0 0'}}>
        {states.map(([s], i) => (i === 0 || f >= sw[i - 1]) && <Plate key={s} s={s} o={i ? go(f, sw[i - 1], 5) : 1} />)}
        {Array.from({length: 34}, (_, i) => { const t = f * (0.12 + r01(i) * 0.1), a = 760 + r01(i + 9) * 330 + Math.sin(f / 50 + i) * 18, b = 300 + ((r01(i + 77) * 420 + t) % 420); return <div key={i} style={{position: 'absolute', left: a, top: b, width: 2 + r01(i) * 2.5, height: 2 + r01(i) * 2.5, borderRadius: 9, background: '#ffd9a0', opacity: (0.12 + 0.35 * r01(i + 21)) * (0.5 + 0.5 * Math.sin(f / 21 + i * 2))}} />; })}
        {write && <svg width={1920} height={1080} style={{position: 'absolute'}}><g transform={states[0][0].startsWith('next') ? 'translate(262 -66)' : 'translate(-20 -44)'}><Pen d="M 1190,846 C 1160,828 1150,866 1120,848 C 1096,832 1086,866 1060,850 C 1040,836 1030,866 1006,850" e={go(f, wr, 34, (t) => t)} w={5} /></g></svg>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(5,8,18,.72) 0%, transparent 22%)'}} />
      {line && <><AbsoluteFill style={{background: 'radial-gradient(ellipse 720px 330px at 72% 21%, rgba(5,9,22,.62), transparent 76%)'}} /><Say text={line} x={1385} y={230} w={900} size={line.length > 24 ? 82 : 100} color={C.paper} hi={highlight} from={from ? cue(from) - 4 : 8} wait={from ? 40 : 90} /></>}
      {sw.map((t, i) => <Sfx key={i} at={t} src="click" v={0.7} />)}
    </AbsoluteFill>
  );
};
