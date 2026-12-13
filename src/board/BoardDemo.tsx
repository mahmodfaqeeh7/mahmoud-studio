import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';

/**
 * Board-native demo ("director way"): one endless board, a camera smaller than it.
 * Each moment, the camera shifts 25–50% of a screen to free space and the new
 * content draws itself there, while earlier content stays visible at the edges.
 * Content here is made FOR the board (not full-screen scenes).
 */

type Cam = {x: number; y: number; s?: number};
type Moment = {at: number; cam: Cam};

const fps = 30;
const sec = (s: number) => Math.round(s * fps);
const MOVE = 20; // camera move length (frames)

// --- timeline (silent demo, ~38 s) ---
const M: Moment[] = [
  {at: sec(0.3), cam: {x: 1150, y: 560}},              // 1  the claim: 8 seconds
  {at: sec(4.5), cam: {x: 1620, y: 760}},              // 2  goldfish (shift ~25%)
  {at: sec(8.5), cam: {x: 1420, y: 660, s: 0.82}},     // 3  step back: stamp over both
  {at: sec(11.5), cam: {x: 2280, y: 520}},             // 4  the "source" card (~45%)
  {at: sec(16), cam: {x: 2780, y: 900}},               // 5  no study (~30%)
  {at: sec(20), cam: {x: 3420, y: 620}},               // 6  phone + 47 seconds (~35%)
  {at: sec(25.5), cam: {x: 4080, y: 980}},             // 7  decline chart (~35%)
  {at: sec(30.5), cam: {x: 4700, y: 640}},             // 8  host: the finger
];
export const BOARD_DEMO_FRAMES = sec(38);
const END = sec(34.5);
const BOARD = {w: 5600, h: 1700};

const ease = Easing.bezier(0.65, 0, 0.35, 1);

const useCam = () => {
  const f = useCurrentFrame();
  const {width} = useVideoConfig();
  let cam: Required<Cam> = {x: M[0].cam.x, y: M[0].cam.y, s: M[0].cam.s ?? 1};
  for (let i = 1; i < M.length; i++) {
    const a = M[i].at - MOVE;
    if (f < a) break;
    const p = ease(Math.min(1, (f - a) / MOVE));
    const prev = cam, nx = M[i].cam;
    cam = {x: prev.x + (nx.x - prev.x) * p, y: prev.y + (nx.y - prev.y) * p, s: prev.s + ((nx.s ?? 1) - prev.s) * p};
  }
  if (f > END) {
    const p = ease(Math.min(1, (f - END) / sec(1.6)));
    const sAll = Math.min(width / BOARD.w, 1080 / BOARD.h) * 0.95;
    cam = {x: cam.x + (BOARD.w / 2 - cam.x) * p, y: cam.y + (BOARD.h / 2 - cam.y) * p, s: cam.s * (sAll / cam.s) ** p};
  }
  return cam;
};

/** frames since an element should appear (negative = not yet) */
const useSince = (moment: number, delay = 0) => useCurrentFrame() - (M[moment].at + sec(delay));

// ---------- primitives ----------
const Pop: React.FC<{m: number; d?: number; x: number; y: number; children: React.ReactNode; rot?: number; from?: 'up' | 'scale'}> = ({m, d = 0, x, y, children, rot = 0, from = 'up'}) => {
  const t = useSince(m, d);
  const {fps: f} = useVideoConfig();
  if (t < 0) return null;
  const sp = spring({frame: t, fps: f, config: {damping: 14, stiffness: 140}});
  const tr = from === 'scale' ? `scale(${interpolate(sp, [0, 1], [2.2, 1])})` : `translateY(${interpolate(sp, [0, 1], [40, 0])}px)`;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) ${tr}`, opacity: Math.min(1, t / 8), direction: 'rtl', textAlign: 'center'}}>
      {children}
    </div>
  );
};

/** words appear one after another */
const Write: React.FC<{m: number; d?: number; x: number; y: number; text: string; size: number; color?: string; weight?: number; hi?: string}> = ({m, d = 0, x, y, text, size, color = C.paper, weight = 900, hi}) => {
  const t = useSince(m, d);
  if (t < 0) return null;
  const words = text.split(' ');
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', direction: 'rtl', whiteSpace: 'nowrap',
      fontFamily: F.ar, fontWeight: weight, fontSize: size, color}}>
      {words.map((w, i) => {
        const o = interpolate(t - i * 4, [0, 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return <span key={i} style={{opacity: o, display: 'inline-block', transform: `translateY(${(1 - o) * 18}px)`, color: w === hi ? C.orange : undefined}}>{w}{i < words.length - 1 ? ' ' : ''}</span>;
      })}
    </div>
  );
};

/** hand-drawn-ish arrow that draws itself */
const Arrow: React.FC<{m: number; d?: number; from: [number, number]; to: [number, number]; bend?: number; color?: string}> = ({m, d = 0, from, to, bend = 120, color = C.mist}) => {
  const t = useSince(m, d);
  if (t < 0) return null;
  const p = ease(Math.min(1, t / 16));
  const [x1, y1] = from, [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const nx = -(y2 - y1), ny = x2 - x1, nl = Math.hypot(nx, ny) || 1;
  const cx = mx + (nx / nl) * bend, cy = my + (ny / nl) * bend;
  const path = `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`;
  const L = Math.hypot(x2 - x1, y2 - y1) * 1.25;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const head = (a: number) => `${x2 - 34 * Math.cos(ang + a)},${y2 - 34 * Math.sin(ang + a)}`;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <path d={path} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      {p > 0.95 && <polyline points={`${head(0.45)} ${x2},${y2} ${head(-0.45)}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const Fish: React.FC = () => (
  <svg width={300} height={190} viewBox="0 0 300 190">
    <path d="M40 95 C90 20 200 20 240 95 C200 170 90 170 40 95 Z" fill={C.orange} />
    <path d="M232 95 L295 40 L285 95 L295 150 Z" fill="#ff9a3c" />
    <path d="M120 40 C140 10 175 15 185 45" fill="#ff9a3c" />
    <circle cx={85} cy={85} r={12} fill={C.night} />
    <path d="M150 60 C165 85 165 105 150 130" stroke="#ffb067" strokeWidth={6} fill="none" opacity={0.7} />
  </svg>
);

const Phone: React.FC<{m: number; d?: number}> = ({m, d = 0}) => {
  const t = Math.max(0, useSince(m, d));
  const off = (t * 9) % 260;
  return (
    <div style={{width: 300, height: 560, borderRadius: 46, background: '#0a1230', border: `6px solid ${C.mist}88`, overflow: 'hidden', position: 'relative', boxShadow: '0 30px 60px rgba(0,0,0,.5)'}}>
      {Array.from({length: 6}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: 18, right: 18, top: i * 260 - off + 20, height: 230, borderRadius: 18,
          background: i % 2 ? `${C.cobalt}88` : `${C.navy}`, border: `2px solid ${C.cobalt}`}} />
      ))}
    </div>
  );
};

const Bars: React.FC<{m: number; d?: number}> = ({m, d = 0}) => {
  const t = useSince(m, d);
  if (t < 0) return null;
  const data = [{y: '2004', v: 150}, {y: '2012', v: 75}, {y: '2016–20', v: 47}];
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 70, height: 420}}>
      {data.map((b, i) => {
        const p = ease(Math.min(1, Math.max(0, (t - i * 10) / 18)));
        const last = i === data.length - 1;
        return (
          <div key={b.y} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
            <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 46, color: last ? C.orange : C.paper, opacity: p}}>{Math.round(b.v * p)}s</div>
            <div style={{width: 130, height: b.v * 2.3 * p, borderRadius: 14, background: last ? C.orange : C.cobalt}} />
            <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 34, color: C.mist}}>{b.y}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the board ----------
export const BoardDemo: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const cam = useCam();
  const t1 = useSince(0, 0.3);
  const count = Math.round(interpolate(t1, [0, 30], [0, 8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', width: BOARD.w, height: BOARD.h, transformOrigin: '0 0',
        transform: `translate(${width / 2}px, ${height / 2}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`}}>
        <div style={{position: 'absolute', inset: -2000, background: C.night,
          backgroundImage: 'radial-gradient(rgba(11,75,212,.30) 2px, transparent 2.4px)', backgroundSize: '22px 22px'}} />

        {/* 1 · the claim */}
        <Write m={0} x={1150} y={300} text="الجملة اللي انتشرت بكل مكان" size={44} color={C.mist} weight={700} />
        <Pop m={0} d={0.3} x={1150} y={520} from="scale">
          <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 300, color: C.paper, lineHeight: 1}}>{count}</div>
        </Pop>
        <Write m={0} d={1.2} x={1150} y={740} text="ثواني… هاد صار انتباه الإنسان؟" size={56} hi="ثواني…" />

        {/* 2 · goldfish */}
        <Arrow m={1} from={[1340, 560]} to={[1560, 760]} bend={-90} />
        <Pop m={1} d={0.3} x={1780} y={820} from="scale"><Fish /></Pop>
        <Write m={1} d={0.9} x={1780} y={1000} text="السمكة الذهبية: ٩ ثواني" size={52} hi="٩" />
        <Write m={1} d={1.8} x={1450} y={1110} text="يعني إحنا… أقل من سمكة؟" size={44} color={C.mist} weight={700} />

        {/* 3 · stamp over both */}
        <Pop m={2} d={0.4} x={1440} y={660} rot={-12} from="scale">
          <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 130, color: C.orange, border: `12px solid ${C.orange}`, borderRadius: 26, padding: '0 50px', background: `${C.night}cc`}}>مش صحيح</div>
        </Pop>

        {/* 4 · the "source" */}
        <Arrow m={3} from={[1900, 560]} to={[2060, 430]} bend={60} />
        <Pop m={3} d={0.3} x={2330} y={480} rot={2}>
          <div style={{width: 600, background: C.paper, borderRadius: 18, padding: '34px 40px', boxShadow: '0 30px 60px rgba(0,0,0,.5)', textAlign: 'right'}}>
            <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 30, color: '#555', direction: 'ltr', textAlign: 'left'}}>Microsoft Canada · 2015</div>
            <div style={{height: 3, background: '#ccc', margin: '18px 0'}} />
            {[0, 1, 2].map((i) => <div key={i} style={{height: 18, background: '#ddd', borderRadius: 9, margin: '14px 0', width: `${90 - i * 15}%`, marginLeft: 'auto'}} />)}
            <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 40, color: C.night, background: '#ffd9b0', borderRadius: 10, padding: '6px 16px', marginTop: 16}}>انتباه الإنسان: ٨ ثواني</div>
          </div>
        </Pop>
        <Write m={3} d={1.6} x={2330} y={830} text="المصدر؟ رقم من موقع إحصائيات" size={44} color={C.mist} weight={700} />

        {/* 5 · no study */}
        <Arrow m={4} from={[2420, 880]} to={[2600, 940]} bend={-50} color={C.orange} />
        <Write m={4} d={0.4} x={2930} y={960} text="ولا دراسة علمية بتثبته" size={60} hi="ولا" />
        <Write m={4} d={1.4} x={2930} y={1060} text="الرقم طلع من الهوا" size={44} color={C.mist} weight={700} />

        {/* 6 · the real number */}
        <Pop m={5} d={0.2} x={3230} y={620}><Phone m={5} /></Pop>
        <Write m={5} d={0.8} x={3640} y={520} text="٤٧ ثانية" size={120} color={C.orange} />
        <Write m={5} d={1.6} x={3640} y={650} text="قديش بنضل على شاشة وحدة" size={44} />
        <Write m={5} d={2.3} x={3640} y={730} text="(غلوريا مارك، ٢٠١٦–٢٠٢٠)" size={34} color={C.mist} weight={700} />

        {/* 7 · decline */}
        <Arrow m={6} from={[3640, 790]} to={[3860, 830]} bend={-70} />
        <Pop m={6} d={0.3} x={4100} y={1020}><Bars m={6} d={0.3} /></Pop>
        <Write m={6} d={2.2} x={4100} y={1300} text="كل سنة… أقل" size={52} />

        {/* 8 · the host */}
        <Pop m={7} d={0.3} x={4860} y={700}><Img src={staticFile('brand/poses/skeptical-mascot-points-with-notebook.png')} style={{height: 620}} /></Pop>
        <Pop m={7} d={1.0} x={4500} y={430} from="scale">
          <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 56, color: C.night, background: C.paper, borderRadius: 30, padding: '18px 40px', boxShadow: '0 20px 40px rgba(0,0,0,.4)'}}>
            المشكلة مش فيك… <span style={{color: '#D8431B'}}>بالإصبع</span>
          </div>
        </Pop>
      </div>
      {/* ambient light stays on the screen */}
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen',
        background: `radial-gradient(ellipse 55% 50% at ${50 + Math.sin(f / 90) * 6}% ${50 + Math.cos(f / 110) * 5}%, rgba(11,75,212,.28), transparent 70%)`}} />
    </AbsoluteFill>
  );
};
