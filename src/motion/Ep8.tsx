// Episode 8 «الأب»: the room that changes behind our backs, and the morphs (watch, dementia, loop, leaves). Timed to the voice with useCue().
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, F} from '../brand';
import {fall, lerp, out, outBack, P, shape, squash, toPath} from './morph';
import {solid, word} from './textMorph';
import {Ink, InkDefs} from './Material';
import {Act, Actor, actor, rr, Stop} from './Actor';
import {Kinetic, useCue, useKinetic} from './Kinetic';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const go = (f: number, at: number, len = 14, e: (t: number) => number = out) => interpolate(f, [at, at + len], [0, 1], {...cl, easing: e});
const DIR = 'episodes/episode-008-the-father/visuals';
const Sfx: React.FC<{at: number; src: string; v?: number}> = ({at, src, v = 0.4}) => <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
const Page: React.FC<{children: React.ReactNode; over?: React.ReactNode; samples?: number}> = ({children, over, samples = 8}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #14264f, ${C.night} 80%)`}}><CameraMotionBlur shutterAngle={190} samples={samples}>{children}</CameraMotionBlur>{over}</AbsoluteFill>
);
const Cam: React.FC<{children: React.ReactNode; z?: number}> = ({children, z = 0.06}) => { const f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig(); return <AbsoluteFill style={{transform: `scale(${1 + z * (f / D)})`}}><svg width={1920} height={1080} style={{overflow: 'visible'}}><InkDefs />{children}</svg></AbsoluteFill>; };
const useActor = (mk: () => Stop[], deps: unknown[]): Actor => useMemo(() => actor(mk()), deps); // eslint-disable-line
const Line: React.FC<{text: string; y: number; size?: number; from?: number; hi?: string; color?: string; x?: number; w?: number; wait?: number}> = ({text, y, size = 84, from = 8, hi, color = C.paper, x = 960, w = 1640, wait = 90}) => {
  const kin = useKinetic([text], from, wait);
  return <div dir="rtl" style={{position: 'absolute', left: x, top: y, width: w, transform: 'translate(-50%,-50%)', textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: size, lineHeight: 1.4, color}}><Kinetic text={text} at={kin?.[0]} hi={hi} box={{lineHeight: 1.15, padding: `0 ${size * 0.2}px ${size * 0.14}px`, borderRadius: 16, boxShadow: '0 10px 0 #b35500'}} /></div>;
};
const put = (d: string, x: number, y: number, s = 1, rot = 0) => { const r = rot * Math.PI / 180, c = Math.cos(r), q = Math.sin(r); return toPath(shape(d).map(([a, b]) => [x + (a * c - b * q) * s, y + (a * q + b * c) * s] as P)); };

// ---------- the room ----------
const r01 = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
/** path-traced plate + what makes it breathe: slow push, dust in the window light, lamp flicker */
export const RoomPlate: React.FC<{state: number; zoom?: number; still?: boolean}> = ({state, still}) => {
  const f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig(), care = state === 5;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#120c06'}}>
      <AbsoluteFill style={{transform: `scale(${still ? 1.02 : 1.02 + 0.035 * (f / D)})`, transformOrigin: '42% 46%'}}>
        <Img src={staticFile(`${DIR}/room_${state}.jpg`)} style={{width: '100%', height: '100%'}} />
        <AbsoluteFill style={{background: 'linear-gradient(102deg, transparent 8%, rgba(255,214,150,.10) 17%, rgba(255,214,150,.03) 34%, transparent 44%)', mixBlendMode: 'screen', opacity: 0.75 + 0.25 * Math.sin(f / 47)}} />
        {!care && <div style={{position: 'absolute', left: 1040, top: 330, width: 620, height: 520, background: 'radial-gradient(ellipse, rgba(255,150,60,.16), transparent 68%)', mixBlendMode: 'screen', opacity: 0.8 + 0.12 * Math.sin(f / 5.3) * Math.sin(f / 13)}} />}
        {Array.from({length: 46}, (_, i) => { const t = (f * (0.05 + r01(i) * 0.07) + r01(i + 50) * 900) % 900, x = 120 + r01(i + 9) * 760 + Math.sin(f / 60 + i) * 22, y = 120 + ((r01(i + 77) * 760 + t) % 760), s = 1.6 + r01(i + 3) * 2.6; return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: 9, background: '#ffe2b0', opacity: (0.18 + 0.42 * r01(i + 21)) * (0.5 + 0.5 * Math.sin(f / 23 + i * 2))}} />; })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
/** a sentence on the empty wall of the room (right side). The room is the background of every text card in chapters 0-3 and the end. */
export const RoomCard: React.FC<{state: number; line: string; highlight?: string; sub?: string}> = ({state, line, highlight, sub}) => {
  const kin = useKinetic([line, sub ?? ''], 8), n = line.length, size = n <= 16 ? 126 : n <= 30 ? 104 : 86;
  return (
    <AbsoluteFill>
      <RoomPlate state={state} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 760px 430px at 72% 32%, rgba(${state === 5 ? '14,30,52' : '12,7,3'},.72), transparent 78%), linear-gradient(0deg, rgba(5,6,12,.86) 0%, transparent 24%)`}} />
      <div dir="rtl" style={{position: 'absolute', left: 1380, top: 345, width: 960, transform: 'translate(-50%,-50%)', textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: size, lineHeight: 1.36, color: C.paper}}>
        <Kinetic text={line} at={kin?.[0]} hi={highlight} box={{lineHeight: 1.15, padding: `0 ${size * 0.2}px ${size * 0.14}px`, borderRadius: 16, boxShadow: '0 10px 0 #b35500'}} />
        {sub && <div style={{fontSize: 46, fontWeight: 700, color: '#e9d9bd', marginTop: 12}}><Kinetic text={sub} at={kin?.[1]} /></div>}
      </div>
    </AbsoluteFill>
  );
};
/** c0: «ركّز بالغرفة»: the room alone, a viewfinder closes on it */
export const Ep8Focus: React.FC = () => {
  const f = useCurrentFrame(), e = go(f, 4, 22), b = lerp(0, 1, e), m = lerp(20, 74, b);
  return (
    <AbsoluteFill><RoomPlate state={0} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(5,6,12,.86) 0%, transparent 26%)'}} />
      {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => <div key={i} style={{position: 'absolute', [x ? 'right' : 'left']: m, [y ? 'bottom' : 'top']: m + (y ? 150 : 0), width: 130, height: 90, opacity: b, borderColor: C.paper, borderStyle: 'solid', borderWidth: `${y ? 0 : 7}px ${x ? 7 : 0}px ${y ? 7 : 0}px ${x ? 0 : 7}px`}} />)}
      <Line text="ركّز بالغرفة" y={250} x={1380} w={900} size={118} hi="بالغرفة" />
      <Sfx at={10} src="click" v={0.5} />
    </AbsoluteFill>
  );
};
/** c4-1..3: the question, then the room of the first minute turns into the room of now, one change per spoken word */
export const Ep8Reveal: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame();
  const q = cue('تغير') + 34, p = cue('اللوحة') + 4, w = cue('الحيطة') + 4, c = cue('والكرسي') + 4, back = p - 26;
  const at = [[p, 6], [w, 7], [c, 4]] as const, old = f >= back;
  const ring = (t: number, x: number, y: number, rx: number, ry: number) => { const e = go(f, t - 2, 16); return e > 0 && <ellipse cx={x} cy={y} rx={rx * (1.25 - 0.25 * e)} ry={ry * (1.25 - 0.25 * e)} fill="none" stroke={C.orange} strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray={`${e} 1`} opacity={1 - go(f, t + 46, 12)} transform={`rotate(-4 ${x} ${y})`} />; };
  const tag = (t: string, on: number, off = 1) => <div dir="rtl" style={{position: 'absolute', right: 90, top: 76, fontFamily: F.ar, fontWeight: 900, fontSize: 48, color: C.night, background: C.paper, borderRadius: 14, padding: '2px 28px 12px', opacity: on * off, transform: `translateY(${(1 - on) * -40}px)`}}>{t}</div>;
  return (
    <AbsoluteFill>
      <RoomPlate state={4} still />
      {old && <AbsoluteFill style={{clipPath: `inset(0 0 0 ${(1 - go(f, back, 18)) * 100}%)`}}>
        <RoomPlate state={0} still />
        {at.map(([t, s]) => <AbsoluteFill key={s} style={{opacity: go(f, t, 12)}}><RoomPlate state={s} still /></AbsoluteFill>)}
      </AbsoluteFill>}
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(5,6,12,.86) 0%, transparent 26%)'}} />
      {!old && <AbsoluteFill style={{background: 'radial-gradient(ellipse 760px 430px at 72% 32%, rgba(4,14,14,.7), transparent 78%)'}} />}
      {f < q + 60 && !old && <Line text="شو اللي تغيّر؟" y={330} x={1380} w={900} size={130} from={cue('السؤال') - 4} wait={12} hi="تغيّر؟" />}
      {old && f < c + 40 && tag('أول الحلقة', go(f, back + 8), 1 - go(f, p - 2, 8))}
      {old && tag('هسا', go(f, c + 16))}
      <svg width={1920} height={1080} style={{position: 'absolute'}}>{ring(p, 668, 372, 262, 196)}{ring(w, 1420, 400, 330, 230)}{ring(c, 196, 790, 262, 226)}</svg>
      <Sfx at={back} src="whoosh_soft" /><Sfx at={p} src="pop_low" v={0.6} /><Sfx at={w} src="pop_low" v={0.6} /><Sfx at={c} src="pop_low" v={0.6} />
    </AbsoluteFill>
  );
};

// ---------- the watch ----------
const WATCH = 'M -62,-470 L 62,-470 L 74,-344 C 150,-322 186,-268 186,-200 L 206,-200 L 206,-168 L 186,-168 C 182,-106 146,-58 74,-38 L 62,90 L -62,90 L -74,-38 C -150,-60 -186,-114 -186,-190 C -186,-266 -150,-322 -74,-344 Z';
/** dial and hands, drawn over the WATCH body; cy = centre of the dial */
const Dial: React.FC<{x: number; y: number; s?: number; h: number; m: number; o?: number; drop?: number}> = ({x, y, s = 1, h, m, o = 1, drop = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={138} fill="#f7f2e7" stroke="#8a5a1c" strokeWidth={10} />
    {Array.from({length: 12}, (_, i) => <rect key={i} x={-4} y={-122} width={i % 3 ? 6 : 10} height={i % 3 ? 16 : 28} rx={2} fill={C.night} transform={`rotate(${i * 30})`} />)}
    <g transform={`translate(0 ${drop * 900}) rotate(${h + drop * 160})`}><rect x={-8} y={-76} width={16} height={90} rx={7} fill={C.night} /></g>
    <g transform={`translate(${drop * 60} ${drop * drop * 900}) rotate(${m - drop * 240})`}><rect x={-5} y={-112} width={10} height={128} rx={5} fill={C.orange} /></g><circle r={12} fill={C.night} />
  </g>
);
const WatchStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('هالساعة') - 6, b = cue('تضيع') - 4;
  const A = useActor(() => [{at: a - 16, len: 1, body: solid(rr(640, 230, 24)), x: 960, y: 560, fill: C.orange}, {at: a, len: 14, body: word('ساعة', 420), x: 960, y: 540, fill: C.orange, spread: 7}, {at: a + 26, len: 17, body: solid(shape(WATCH)), x: 960, y: 740, fill: '#7a4a22', spread: 6}], [a]);
  const d = go(f, a + 40, 10), hide = interpolate(f, [b, b + 26], [0, 1], {...cl, easing: fall}), dr = go(f, a - 16, 11, outBack);
  return <Cam><g transform={`translate(${hide * 260} ${(f < a ? (1 - dr) * -620 : 0) + hide * 900}) rotate(${hide * 50} 960 560)`}><Act a={A} sq={squash(f, a + 42, 0.08) * (hide > 0 ? 0 : 1)} />{d > 0 && <Dial x={960} y={550} s={d} h={-60} m={f * 5} />}</g>
    {hide > 0.4 && <path d={toPath(shape(WATCH).map(([x, y]) => [960 + x, 740 + y] as P))} fill="none" stroke={C.mist} strokeWidth={6} strokeDasharray="22 18" opacity={go(f, b + 12, 14)} />}</Cam>;
};
export const Ep8Watch: React.FC = () => { const cue = useCue(), f = useCurrentFrame(), o = 1 - go(f, cue('هالساعة') - 26, 9); return <Page over={<>{o > 0 && <div style={{opacity: o, transform: `translateY(${(1 - o) * -140}px)`}}><Line text="بتضحك؟" y={500} size={170} /></div>}<Line text="رح تضل تضيع… طول الفيلم" y={135} size={84} from={cue('رح') - 4} hi="تضيع" /><Sfx at={cue('هالساعة') - 4} src="pop" /><Sfx at={cue('تضيع')} src="whoosh_soft" v={0.6} /></>}><WatchStage /></Page>; };

// ---------- «خرف»: the word becomes a head, and what it holds leaves one by one ----------
const HEAD = 'M 40,0 L -190,0 C -196,-70 -190,-120 -214,-176 C -268,-250 -286,-330 -262,-420 C -232,-530 -130,-590 -10,-586 C 120,-582 214,-500 226,-384 C 228,-356 222,-336 232,-314 L 268,-250 C 274,-236 266,-228 250,-224 L 232,-220 C 236,-196 232,-186 226,-176 C 236,-160 230,-150 222,-142 C 226,-112 206,-90 170,-90 L 84,-94 C 60,-80 46,-46 40,0 Z';
const LEAF = 'M 0,0 C -46,-30 -52,-92 0,-150 C 52,-92 46,-30 0,0 Z';
const DemStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('خرف') - 5, h = cue('مرض') - 12;
  const A = useActor(() => [{at: a - 15, len: 1, body: solid(rr(560, 230, 24)), x: 960, y: 520, fill: C.orange}, {at: a, len: 14, body: word('خرف', 460), x: 960, y: 480, fill: C.orange, spread: 6}, {at: h, len: 20, body: solid(shape(HEAD)), x: 720, y: 860, fill: C.paper, spread: 7}], [a, h]);
  const it: [string, number, number, number][] = [['الذاكرة', cue('الذاكره') - 3, 640, 430], ['الوقت', cue('والوقت') - 3, 790, 520], ['الوجوه', cue('ووجوه') - 3, 660, 610]];
  return <Cam><g transform={f < a ? `translate(0 ${(1 - go(f, a - 15, 11, outBack)) * -640})` : undefined}><Act a={A} /></g>
    {it.map(([t, at, x, y], i) => { const on = go(f, h + 18 + i * 4, 10, outBack), u = interpolate(f, [at, at + 40], [0, 1], cl), e = out(u); const X = lerp(x, 1330, e), Y = lerp(y, 330 + i * 190, e) - Math.sin(Math.PI * e) * 90; return on > 0 && <g key={t}>
      {u > 0 && <ellipse cx={x} cy={y - 12} rx={92 * go(f, at + 4, 10)} ry={44 * go(f, at + 4, 10)} fill={C.night} />}
      <text x={X} y={Y} textAnchor="middle" fontFamily={F.ar} fontWeight={900} fontSize={lerp(52, 104, e) * on} fill={u > 0.05 ? C.orange : C.night} transform={`rotate(${Math.sin(u * 7) * (1 - u) * 9} ${X} ${Y})`}>{t}</text></g>; })}</Cam>;
};
export const Ep8Dementia: React.FC = () => { const cue = useCue(), f = useCurrentFrame(), a = cue('Dementia'), o = go(f, a - 4, 8) * (1 - go(f, cue('مرض') - 12, 9)); return <Page over={<><div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 96, color: C.paper, opacity: o}}>Dementia</div><Sfx at={cue('خرف') - 4} src="pop" /><Sfx at={cue('الذاكره')} src="whoosh_soft" /><Sfx at={cue('والوقت')} src="whoosh_soft" /><Sfx at={cue('ووجوه')} src="whoosh_soft" /></>}><DemStage /></Page>; };

/** c4-11: it is an illness, not just age: two of three people in their nineties don't have it */
export const Ep8Thirds: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('تلتين') - 6, o = 1 - go(f, a - 8, 9), n = cue('ما', 0) - 4;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #14264f, ${C.night} 80%)`}}>
      {o > 0 && <div style={{opacity: o, transform: `translateY(${(1 - o) * -140}px)`}}><Line text="الخرف مرض… مش كِبَر وبس" y={470} size={130} hi="مرض" /></div>}
      <svg width={1920} height={1080} style={{position: 'absolute'}}><InkDefs />{[1420, 940, 460].map((x, i) => { const e = go(f, a + i * 6, 13, outBack), sick = i === 2; return e > 0 && <g key={x} transform={`translate(${x + 10} ${780}) scale(${0.72 * e} ${0.72 * e})`}><Ink d={toPath(shape(HEAD))} fill={sick ? C.orange : C.paper} />{sick && <g opacity={go(f, n + 18, 10)}><ellipse cx={-120} cy={-440} rx={80} ry={40} fill={C.night} /><ellipse cx={20} cy={-350} rx={92} ry={44} fill={C.night} /><ellipse cx={-110} cy={-260} rx={80} ry={38} fill={C.night} /></g>}</g>; })}</svg>
      {f > a && <Line text="2 من كل 3 بالتسعينات… ما معهم خرف" y={190} size={84} from={a + 8} wait={14} hi="ما معهم" />}
      <Sfx at={a} src="pop_low" v={0.5} />
    </AbsoluteFill>
  );
};

// ---------- the loop ----------
const LoopStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('الوقت') - 8, b = cue('دايرة') - 6;
  const A = useActor(() => [{at: a, len: 1, body: solid(rr(1300, 26, 12)), x: 960, y: 500, fill: C.orange}, {at: b - 2, len: 18, body: word('دايرة', 330), x: 960, y: 555, fill: C.orange, spread: 7}], [a, b]);
  const g = go(f, a, 18), ring = go(f, b + 8, 40), t = f - b - 8;
  return <Cam z={0.04}>{f >= a && <g transform={f < b - 2 ? `translate(960 0) scale(${g} 1) translate(-960 0)` : undefined}><Act a={A} /></g>}
    {ring > 0 && <><circle cx={960} cy={485} r={372} fill="none" stroke={C.paper} strokeWidth={14} pathLength={1} strokeDasharray={`${ring} 1`} strokeLinecap="round" transform="rotate(-90 960 485)" />{Array.from({length: 12}, (_, i) => <rect key={i} x={954} y={135} width={12} height={34} rx={4} fill={C.mist} opacity={go(f, b + 10 + i * 3, 6)} transform={`rotate(${i * 30} 960 485)`} />)}<g transform={`rotate(${t * 6} 960 485)`}><circle cx={960} cy={113} r={24} fill={C.orange} /></g></>}</Cam>;
};
export const Ep8Loop: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('الوقت') - 16, o = 1 - go(f, a, 9), gl = f < 7 ? (f % 2 ? 16 : -12) : 0;
  return <Page over={<>{o > 0 && <div style={{opacity: o, transform: `translate(${gl}px, ${(1 - o) * -140}px)`}}><Line text="لأ… الفيديو ما علّق" y={440} size={140} hi="ما علّق" /><Line text="المشهد انعاد" y={650} size={84} from={cue('المشهد') - 4} color={C.mist} /></div>}<Sfx at={0} src="tape" v={0.6} /><Sfx at={cue('دايرة')} src="whoosh_soft" /></>}><LoopStage /></Page>;
};

// ---------- the tree that loses its leaves: every leaf is something he knew; the watch is the last one ----------
const TRUNK = 'M -34,0 C -22,-120 -40,-190 -30,-280 C -90,-350 -190,-380 -270,-470 L -254,-484 C -180,-420 -100,-390 -40,-356 C -50,-450 -90,-530 -120,-620 L -100,-626 C -66,-550 -30,-480 -14,-400 C 0,-500 30,-600 60,-690 L 80,-684 C 58,-590 34,-490 26,-380 C 80,-430 160,-470 240,-560 L 256,-546 C 190,-450 100,-390 38,-310 C 30,-200 34,-110 52,0 Z';
const LV: [string, number, number, number][] = [['لوسي', -270, -500, -38], ['باريس', -120, -650, -12], ['الشقة', 70, -715, 10], ['آن', 250, -585, 36], ['الشغل', -205, -395, -58], ['اسمه', 180, -455, 48], ['إمه', -30, -560, 0], ['البيت', 130, -610, 22], ['الوقت', -200, -575, -26]];
const TreeStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig();
  const g = 8, d0 = cue('يوقع') - 4, lf = Math.max(24, cue('شجره') - 16), end = cue('متاكد') - 6, w = cue('الساعه') - 6, sway = Math.sin(f / 26) * 1.1, step = (end - d0) / LV.length;
  const grow = go(f, g, 24), wt = go(f, w, 18, outBack);
  return <Cam z={0.05}><g transform={`translate(${lerp(960, 640, go(f, w - 8, 26))} 930) scale(${grow}) rotate(${sway})`}>
    <Ink d={toPath(shape(TRUNK))} fill="#8a5b34" lift={0.7} />
    {Array.from({length: 26}, (_, i) => { const [, x, y, r] = LV[i % LV.length], fa = d0 + (i / 26) * (end - d0), u = interpolate(f, [fa, fa + 46], [0, 1], cl), jx = (r01(i) - 0.5) * 130, jy = (r01(i + 40) - 0.5) * 110; return <g key={i} opacity={0.75 * go(f, lf + i * 0.5, 8) * (1 - go(f, fa + 38, 10))} transform={`translate(${x + jx + Math.sin(u * 8 + i) * 60 * u} ${y + jy + u * u * 620}) rotate(${r + (r01(i + 9) - 0.5) * 80 + u * 200}) scale(0.34)`}><path d={LEAF} fill={i % 3 ? '#5f8f4e' : '#7ba75a'} /></g>; })}
    {LV.map(([t, x, y, r], i) => { const fa = d0 + i * step, u = interpolate(f, [fa, fa + 52], [0, 1], cl); return <g key={t} opacity={go(f, lf + i * 2, 8) * (1 - go(f, fa + 44, 10))} transform={`translate(${x + Math.sin(u * 7 + i) * 90 * u} ${y + u * u * 640}) rotate(${Math.sin(u * 9 + i) * 34 * u})`}><g transform={`rotate(${r}) translate(0 40) scale(0.95)`}><Ink d={toPath(shape(LEAF))} fill="#3f7d3f" lift={0.5} texture={0.7} /></g><text x={r > 5 ? 26 : r < -5 ? -26 : 0} y={-16} textAnchor="middle" fontFamily={F.ar} fontWeight={900} fontSize={40} fill={C.paper} stroke={C.night} strokeWidth={7} paintOrder="stroke">{t}</text></g>; })}
  </g>
    {wt > 0 && <g transform={`translate(1330 ${lerp(1200, 0, wt)})`}><Ink d={put(WATCH, 0, 700, 1)} fill="#7a4a22" /><Dial x={0} y={510} h={-60} m={(f * 1.2) % 360} /></g>}
  </Cam>;
};
export const Ep8Tree: React.FC = () => { const cue = useCue(); return <Page samples={6} over={<><Sfx at={cue('يوقع')} src="whoosh_soft" v={0.3} /><Sfx at={cue('الساعه') - 4} src="pop_low" v={0.6} /></>}><TreeStage /></Page>; };

// ---------- two shots of the same face ----------
export type PairProps = {a: {src: string; t: string}; b: {src: string; t: string}; credit?: string; mark?: string};
export const ClipPair: React.FC<PairProps> = ({a, b, credit, mark = '='}) => {
  const f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig();
  const card = (q: {src: string; t: string}, at: number, x: number, rot: number) => { const e = go(f, at, 15, outBack); return e > 0 && (
    <div style={{position: 'absolute', left: x, top: 455, transform: `translate(-50%,-50%) translateY(${(1 - go(f, at, 15)) * 240}px) rotate(${rot}deg) scale(${1 + f * 0.0002})`, opacity: go(f, at, 5)}}>
      <div style={{background: '#fbf8f2', padding: 14, boxShadow: '14px 18px 0 rgba(7,15,38,.8), 0 26px 50px rgba(0,0,0,.45)'}}><div style={{width: 800, height: 560, overflow: 'hidden', background: '#000'}}><OffthreadVideo src={staticFile(q.src)} muted playbackRate={0.7} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div></div>
      <div dir="rtl" style={{textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 56, color: C.paper, marginTop: 14}}>{q.t}</div>
    </div>); };
  const m = go(f, Math.min(D * 0.45, 60), 12, outBack);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #14264f, ${C.night} 80%)`}}>{card(a, 5, 1420, 1.4)}{card(b, 16, 500, -1.4)}
    <div style={{position: 'absolute', left: 960, top: 455, transform: `translate(-50%,-50%) scale(${m})`, width: 130, height: 130, borderRadius: 70, background: C.orange, color: C.night, fontFamily: F.en, fontWeight: 800, fontSize: 96, lineHeight: '122px', textAlign: 'center', boxShadow: '0 10px 0 #b35500'}}>{mark}</div>
    {credit && <div style={{position: 'absolute', left: 60, top: 50, fontFamily: F.en, fontWeight: 800, fontSize: 18, color: C.mist}}>{credit}</div>}</AbsoluteFill>;
};
/** a full-frame film shot, no title: for the moments that must stay quiet */
export const FilmFull: React.FC<{src: string; ms: number; credit?: string; rate?: number}> = ({src, credit, rate = 0.8}) => {
  const f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig();
  return <AbsoluteFill style={{background: '#000'}}><AbsoluteFill style={{transform: `scale(${1 + 0.05 * (f / D)})`}}><OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill><AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(5,8,18,.55)), linear-gradient(0deg, rgba(5,8,18,.7), transparent 24%)'}} />{credit && <div style={{position: 'absolute', left: 60, top: 50, fontFamily: F.en, fontWeight: 800, fontSize: 18, color: '#d8dbe4'}}>{credit}</div>}</AbsoluteFill>;
};

// ---------- c6-1..3: the cupboard opens on a hospital corridor (tools/blender/build_corridor.py) ----------
const SEC = 5.9;
export const Ep8Door: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D, fps} = useVideoConfig();
  const o = cue('خزانة') + 6, rate = Math.min(1, Math.max(0.45, (SEC * fps) / Math.max(1, D - o))), n = Math.floor((SEC * fps) / rate) - 2, src = staticFile(`${DIR}/corridor.mp4`), st = {width: '100%', height: '100%', objectFit: 'cover'} as const;
  const call = cue('تناديه') - 6, c = go(f, call, 14) * (1 - go(f, o - 12, 12)), dad = cue('بابا') - 4;
  return (
    <AbsoluteFill style={{background: '#04070a'}}>
      <AbsoluteFill style={{transform: `scale(${f < o ? 1 + 0.05 * (f / o) : 1.05 + 0.03 * ((f - o) / Math.max(1, D - o))})`}}>
        {f < o ? <Img src={staticFile(`${DIR}/corridor_0.jpg`)} style={st} /> : <Sequence from={o} layout="none">{f - o < n ? <OffthreadVideo src={src} muted playbackRate={rate} style={st} /> : <Img src={staticFile(`${DIR}/corridor_1.jpg`)} style={st} />}</Sequence>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(4,7,12,.85), transparent 24%), radial-gradient(ellipse 62% 74% at 50% 50%, transparent 45%, rgba(4,8,12,.82) 100%)'}} />
      {c > 0 && <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 150, color: '#f6e6c8', opacity: c * (0.7 + 0.3 * Math.sin(f / 6)), letterSpacing: 0, filter: `blur(${(1 - c) * 14 + 1.2}px)`, transform: `scale(${1 + (f - call) * 0.0016})`}}>بابا…</div>}
      {f > dad && <div dir="rtl" style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 110, color: '#fff3dc', opacity: go(f, dad, 16), filter: `blur(${(1 - go(f, dad, 16)) * 12}px)`, textShadow: '0 0 40px rgba(255,190,110,.7)'}}>بابا</div>}
      <Sfx at={o} src="tape" v={0.35} />
    </AbsoluteFill>
  );
};
