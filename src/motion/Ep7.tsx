// Episode 7 «كفرناحوم»: the morph scenes, every change timed to the spoken word with useCue().
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Freeze, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, F} from '../brand';
import {fall, lerp, out, outBack, P, shape, squash, toPath} from './morph';
import {Body, solid, word} from './textMorph';
import {Ink, InkDefs} from './Material';
import {Act, Actor, actor, rr, Stop} from './Actor';
import {Kinetic, useCue, useKinetic} from './Kinetic';
import {HookStage} from './HookMorph';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const go = (f: number, at: number, len = 14, e = out) => interpolate(f, [at, at + len], [0, 1], {...cl, easing: e});
const Sfx: React.FC<{at: number; src: string; v?: number}> = ({at, src, v = 0.4}) => <Sequence from={Math.max(0, Math.round(at))} layout="none"><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
/** background and sounds stay outside the blur */
const Page: React.FC<{children: React.ReactNode; over?: React.ReactNode; under?: React.ReactNode; samples?: number}> = ({children, over, under, samples = 8}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #14264f, ${C.night} 80%)`}}>
    {under}<CameraMotionBlur shutterAngle={190} samples={samples}>{children}</CameraMotionBlur>{over}
  </AbsoluteFill>
);
const Cam: React.FC<{children: React.ReactNode; z?: number}> = ({children, z = 0.06}) => { const f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig(); return <AbsoluteFill style={{transform: `scale(${1 + z * (f / D)})`}}><svg width={1920} height={1080} style={{overflow: 'visible'}}><InkDefs />{children}</svg></AbsoluteFill>; };
const useActor = (mk: () => Stop[], deps: unknown[]): Actor => useMemo(() => actor(mk()), deps); // eslint-disable-line
const Line: React.FC<{text: string; y: number; size?: number; from?: number; hi?: string; color?: string; x?: number; w?: number}> = ({text, y, size = 84, from = 8, hi, color = C.paper, x = 960, w = 1640}) => {
  const kin = useKinetic([text], from, 90);
  return <div dir="rtl" style={{position: 'absolute', left: x, top: y, width: w, transform: 'translate(-50%,-50%)', textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: size, lineHeight: 1.45, color}}><Kinetic text={text} at={kin?.[0]} hi={hi} box={{lineHeight: 1.15, padding: `0 ${size * 0.2}px ${size * 0.14}px`, borderRadius: 16, boxShadow: '0 10px 0 #b35500'}} /></div>;
};
const at0 = (d: string, x: number, y: number, s = 1, sx = 1) => toPath(shape(d).map(([a, b]) => [x + a * s * sx, y + b * s] as P));

const KID = 'M -14,-205 C -50,-215 -52,-300 0,-300 C 52,-300 50,-215 14,-205 C 16,-196 22,-192 34,-188 C 56,-182 62,-160 66,-120 L 72,-78 C 72,-66 56,-66 54,-78 L 47,-122 L 45,-82 L 40,-6 C 40,0 8,0 8,-6 L 2,-76 L -2,-76 L -8,-6 C -8,0 -40,0 -40,-6 L -45,-82 L -47,-122 L -54,-78 C -56,-66 -72,-66 -72,-78 L -66,-120 C -62,-160 -56,-182 -34,-188 C -22,-192 -16,-196 -14,-205 Z';
const MAN = 'M -12,-330 C -42,-340 -42,-410 0,-410 C 42,-410 42,-340 12,-330 C 14,-320 24,-316 40,-312 C 64,-306 72,-280 74,-240 L 78,-170 C 78,-156 60,-156 58,-170 L 52,-236 L 50,-170 L 42,-6 C 42,0 10,0 10,-6 L 3,-150 L -3,-150 L -10,-6 C -10,0 -42,0 -42,-6 L -50,-170 L -52,-236 L -58,-170 C -60,-156 -78,-156 -78,-170 L -74,-240 C -72,-280 -64,-306 -40,-312 C -24,-316 -14,-320 -12,-330 Z';
const BABY = 'M -12,-92 C -44,-96 -46,-168 0,-168 C 46,-168 44,-96 12,-92 C 40,-88 50,-60 52,-20 C 52,-4 40,0 0,0 C -40,0 -52,-4 -52,-20 C -50,-60 -40,-88 -12,-92 Z';
const HOUSE = 'M 0,-520 L 330,-300 L 270,-300 L 270,0 L -270,0 L -270,-300 L -330,-300 Z';
const SCALES = 'M -14,-520 L 14,-520 L 14,-440 L 330,-440 L 330,-418 L 250,-418 L 360,-230 Q 360,-170 240,-170 Q 120,-170 120,-230 L 230,-418 L 14,-418 L 14,-40 L 130,-40 L 130,0 L -130,0 L -130,-40 L -14,-40 L -14,-418 L -230,-418 L -120,-230 Q -120,-170 -240,-170 Q -360,-170 -360,-230 L -250,-418 L -330,-418 L -330,-440 L -14,-440 Z';
const POT = 'M -210,-230 L -270,-230 Q -290,-230 -290,-210 L -290,-180 Q -290,-160 -270,-160 L -205,-160 L -190,-40 Q -186,0 -140,0 L 140,0 Q 186,0 190,-40 L 205,-160 L 270,-160 Q 290,-160 290,-180 L 290,-210 Q 290,-230 270,-230 Z';
const PAPER = 'M -270,-690 L 190,-690 L 270,-610 L 270,0 L -270,0 Z';

// ---------- c0: the hook ----------
/** plays a fixed animation at normal speed after each cue and waits before the next: [real frame, design frame] */
const warp = (f: number, map: [number, number][], end: number) => { let i = -1; while (i < map.length - 1 && f >= map[i + 1][0]) i++; if (i < 0) return 0; const [a, d] = map[i], n = map[i + 1]; const plan = (n ? n[1] : end) - d, real = n ? n[0] - a : Infinity; return d + Math.min((f - a) * (plan > real ? plan / real : 1), plan - 0.01); };
const Warp: React.FC<{map: [number, number][]; end: number; children: React.ReactNode}> = ({map, end, children}) => <Freeze frame={warp(useCurrentFrame(), map, end)}>{children}</Freeze>;
export const Ep7Hook: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame();
  const m: [number, number][] = [[cue('اتناعش') - 32, 0], [cue('ورقة') - 8, 59], [cue('قضية') - 35, 116], [cue('لأنهم') - 14, 171], [cue('زين') - 28, 239]];
  const real = (d: number) => { let i = 0; while (i < m.length - 1 && d >= m[i + 1][1]) i++; return m[i][0] + d - m[i][1]; };
  const k = cue('كفرناحوم');
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #14264f, ${C.night} 80%)`}}>
      <CameraMotionBlur shutterAngle={200} samples={10}><AbsoluteFill style={{transform: `scale(${1 + 0.03 * Math.sin(f / 95)})`}}><Warp map={m} end={320}><HookStage /></Warp></AbsoluteFill></CameraMotionBlur>
      {f > k - 6 && <div dir="rtl" style={{position: 'absolute', left: 960, top: 190, transform: `translate(-50%,-50%) translateY(${(1 - go(f, k - 4)) * 60}px)`, opacity: go(f, k - 4, 6), fontFamily: F.ar, fontWeight: 900, fontSize: 84, color: C.night, whiteSpace: 'nowrap'}}>فيلم كفرناحوم</div>}
      {([[11, 'pop_low', 0.5], [30, 'pop_hi', 0.3], [62, 'whoosh_soft', 0.4], [120, 'whoosh_soft', 0.4], [150, 'paper_slap', 0.8], [176, 'pop', 0.4], [242, 'whoosh_soft', 0.5], [268, 'pop_low', 0.6]] as [number, string, number][]).map(([d, s, v]) => <Sfx key={d} at={real(d)} src={s} v={v} />)}
    </AbsoluteFill>
  );
};

// ---------- c2-12: «بيت» becomes a house, the house falls, he walks out ----------
const HomeStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame();
  const a = cue('البيت') - 4, b = cue('بيحمي') + 6, c = cue('بيت') - 2, d = cue('فطلع') - 4;
  const A = useActor(() => [{at: a - 16, len: 1, body: solid(rr(620, 220, 22)), x: 960, y: 500, fill: C.orange}, {at: a, len: 14, body: word('بيت', 420), x: 960, y: 480, fill: C.orange, spread: 6}, {at: b, len: 16, body: solid(shape(HOUSE)), x: 960, y: 800, fill: C.paper, spread: 5}, {at: c, len: 12, body: solid(rr(1180, 26, 10)), x: 960, y: 826, fill: '#8a94a8'}], [a, b, c]);
  const w = interpolate(f, [d, d + 70], [0, 1], cl), kid = go(f, 3, 12, outBack), drop = go(f, a - 16, 11, outBack);
  return <Cam>
    <g transform={f < a ? `translate(0 ${(1 - drop) * -520})` : undefined}><Act a={A} sq={squash(f, b + 14, 0.08) * (f < c ? 1 : 0)} /></g>
    {f > b + 12 && f < c && <rect x={905} y={640} width={110} height={160 * go(f, b + 12, 8)} fill={C.night} />}
    {kid > 0 && <Ink d={at0(KID, lerp(960, 330, w), 800 - Math.abs(Math.sin(w * 22)) * 9 * (w > 0 && w < 1 ? 1 : 0), 0.62 * kid)} fill={C.orange} lift={0.6} />}
  </Cam>;
};
export const Ep7Home: React.FC = () => { const cue = useCue(); return <Page over={<><Sfx at={cue('البيت')} src="pop" /><Sfx at={cue('بيت')} src="paper_slap" v={0.6} /></>}><HomeStage /></Page>; };

// ---------- c3-10/11: the neighbours' cartoon in a mirror ----------
const toon = (f: number, x: number, y: number, s: number) => { const h = Math.floor(f / 7) % 4; return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-150} y={-100} width={300} height={200} fill={['#3a7bff', '#ffb02e', '#38b57a', '#ff6f59'][Math.floor(f / 34) % 4]} /><circle cx={-60 + ((f * 3) % 120)} cy={20 - Math.abs(Math.sin(f / 6)) * 60} r={34} fill={C.paper} /><rect x={-150} y={56} width={300} height={44} fill={['#1c3b80', '#7a4a12', '#17573a', '#7c2f24'][Math.floor(f / 34) % 4]} /><path d="M 90,-62 l 9,20 21,2 -16,14 5,21 -19,-11 -19,11 5,-21 -16,-14 21,-2 Z" fill="#fff" transform={`rotate(${h * 6} 90 -45)`} /></g>; };
const MirrorStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame();
  const tv = cue('تلفزيون') - 8, w = cue('كرتون') - 4, m = cue('مراية') - 5, k = cue('يحضروا') - 10;
  const A = useActor(() => [{at: tv, len: 1, body: solid(rr(400, 280, 14)), x: 500, y: 560, fill: C.orange}, {at: w, len: 13, body: word('كرتون', 250), x: 500, y: 520, fill: C.orange, spread: 7}, {at: m, len: 18, body: solid(rr(420, 520, 26)), x: 1390, y: 740, rot: 3, fill: '#cfdcf2', spread: 6}], [tv, w, m]);
  const win = go(f, cue('الجيران') - 4, 14, outBack), on = go(f, m + 18, 14), kids = go(f, k, 16, outBack), fl = 0.75 + 0.25 * Math.sin(f * 0.9);
  return <Cam z={0.05}>
    <g transform={`translate(500 420) scale(${win}) translate(-500 -420)`}><rect x={230} y={190} width={540} height={470} rx={12} fill="#0a1430" stroke="#2b4a86" strokeWidth={18} /><rect x={200} y={655} width={600} height={24} rx={8} fill="#2b4a86" /></g>
    {f >= m + 6 && <g opacity={go(f, m + 6, 10)}>{toon(f, 500, 430, 1.35)}</g>}
    {on > 0 && <><path d={`M 700,360 L ${lerp(700, 1210, on)},${lerp(360, 300, on)} L ${lerp(700, 1230, on)},${lerp(520, 690, on)} L 700,520 Z`} fill="#ffcf8a" opacity={0.13 * fl} />{kids > 0 && <path d="M 1210,420 L 1230,660 L 930,840 L 800,700 Z" fill="#ffcf8a" opacity={0.16 * fl * kids} />}</>}
    <g transform={f < w ? `translate(500 420) scale(${go(f, tv, 12, outBack)}) translate(-500 -420)` : undefined}><Act a={A} sq={squash(f, m + 18, 0.06)} /></g>
    {on > 0 && <g transform="rotate(3 1390 740)" opacity={on}><rect x={1205} y={245} width={370} height={470} rx={14} fill="#0a1430" /><g transform="scale(-1 1) translate(-2780 0)">{toon(f, 1390, 480, 1.18)}</g><path d="M 1225,600 L 1470,250 L 1520,250 L 1225,680 Z" fill="#fff" opacity={0.12} /></g>}
    {kids > 0 && <><Ink d={at0(KID, 800, 850, 0.92 * kids)} fill={C.orange} lift={0.7} /><Ink d={at0(BABY, 925, 850, 0.86 * kids)} fill={C.paper} lift={0.7} /></>}
  </Cam>;
};
export const Ep7Mirror: React.FC = () => { const cue = useCue(); return <Page over={<><Line text="طفولة زين كلها… من بيت غيره" y={118} size={76} from={cue('طفولة') - 4} hi="بيت غيره" /><Sfx at={cue('كرتون')} src="pop_hi" /><Sfx at={cue('مراية')} src="whoosh_soft" /><Sfx at={cue('يحضروا')} src="bubble" /></>}><MirrorStage /></Page>; };

// ---------- c4-4..c4-9: board + morph, one shape travels and leaves its drawing behind ----------
const X = [960, 2360, 3760, 5160], CARD = '#c98b4a', ICE = '#bcd8ff', STEEL = '#8e99ad', WALL = '#6b5a52';
const people: Body = {pieces: [-460, -230, 0, 230, 460].map((x, i) => ({pts: shape(MAN).map(([a, b]) => [a * (0.95 + (i % 2) * 0.1) + x, b * (0.95 + (i % 2) * 0.1)] as P), hole: false, cx: x, w: 156})).reverse()};
const Tag: React.FC<{f: number; at: number; x: number; y: number; t: string; size?: number; color?: string; bg?: string}> = ({f, at, x, y, t, size = 70, color = C.paper, bg}) => { const e = go(f, at, 12, outBack); return e <= 0 ? null : <div dir="rtl" style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateY(${(1 - go(f, at, 12)) * 50}px) scale(${1 + (1 - e) * 0.15})`, opacity: go(f, at, 5), fontFamily: F.ar, fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap', ...(bg ? {background: bg, borderRadius: 18, padding: '4px 34px 12px'} : {})}}>{t}</div>; };
const BoardStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame();
  const t = {ice: cue('تلج') - 6, sugar: cue('وبيرش'), pot: cue('لوح') - 2, tie: cue('طنجرة') - 4, pull: cue('وبيجر'), box: cue('منظمة') - 6, night: cue('بيسهر') - 4, leb: cue('لبناني') - 4, syr: cue('حاله') - 4, ppl: cue('والناس') - 4, wall: cue('كأنهم') + 2, back: cue('ولما') - 8, way: cue('الوحيد') - 4, rx: cue('الوصفة') - 4};
  const A = useActor(() => [{at: t.ice, len: 1, body: solid(rr(250, 250, 34)), x: X[0], y: 700, rot: -8, fill: ICE}, {at: t.pot, len: 20, body: solid(shape(POT)), x: X[1], y: 700, fill: STEEL}, {at: t.box, len: 20, body: solid(rr(520, 380, 10)), x: X[2], y: 760, fill: CARD}, {at: t.ppl, len: 20, body: people, x: X[3], y: 790, fill: '#7f8db0', spread: 8}, {at: t.wall, len: 15, body: solid(rr(1240, 470, 6)), x: X[3], y: 800, fill: WALL, spread: 5}], []);
  const cx = [0, 1, 2].reduce((x, i) => lerp(x, X[i + 1], interpolate(f, [[t.pot, t.box, t.ppl][i] - 3, [t.pot, t.box, t.ppl][i] + 19], [0, 1], {...cl, easing: out})), X[0]);
  const bk = interpolate(f, [t.back, t.back + 34], [0, 1], {...cl, easing: out}), s = lerp(1 + 0.03 * Math.sin(f / 80), 0.305, bk), x = lerp(cx, 3060, bk), y = lerp(540, 640, bk);
  const roll = go(f, t.pull, 34) * 90, pop = go(f, t.ice, 13, outBack);
  return (
    <AbsoluteFill style={{transform: `translate(${960 - x * s}px, ${540 - y * s}px) scale(${s})`, transformOrigin: '0 0'}}>
      <svg width={6200} height={1080} style={{position: 'absolute', overflow: 'visible'}}>
        <InkDefs />
        {/* the path */}
        <path d={`M ${X[0]},880 L ${X[3]},880`} stroke="#2b4a86" strokeWidth={9} strokeDasharray="26 24" pathLength={undefined} style={{clipPath: `inset(-20px ${Math.max(0, 6200 - cx)}px -20px 0)`}} fill="none" />
        {/* what stays behind */}
        {f >= t.pot + 2 && <Ink d={toPath(rr(250, 250, 34).map(([a, b]) => { const r = -0.14; return [X[0] + a * Math.cos(r) - b * Math.sin(r), 700 + a * Math.sin(r) + b * Math.cos(r)] as P; }))} fill={ICE} />}
        {f >= t.box + 2 && <Ink d={at0(POT, X[1] + roll, 700)} fill={STEEL} />}
        {f >= t.ppl + 2 && <Ink d={toPath(rr(520, 380, 10).map(([a, b]) => [X[2] + a, 760 + b] as P))} fill={CARD} />}
        {/* sugar */}
        {f >= t.sugar && Array.from({length: 26}, (_, i) => { const u = go(f, t.sugar + (i * 7) % 22, 12, fall); return <circle key={i} cx={X[0] - 100 + ((i * 53) % 200)} cy={lerp(330, 456 + ((i * 31) % 22), u)} r={7} fill="#fff" opacity={u > 0 ? 1 : 0} />; })}
        {/* skateboard, wheels, rope, the little one inside */}
        {f >= t.pot + 14 && <g transform={`translate(${X[1] + roll} 0)`}>
          <rect x={-270 * go(f, t.pot + 14)} y={706} width={540 * go(f, t.pot + 14)} height={24} rx={12} fill={C.orange} />
          {[-180, 180].map((w) => <g key={w} transform={`translate(${w} 754) rotate(${roll * 2.4}) scale(${go(f, t.pot + 20, 10, outBack)})`}><circle r={30} fill={C.paper} /><rect x={-4} y={-26} width={8} height={52} fill={C.night} /></g>)}
          {f >= t.tie && <path d={`M 285,-0 M 288,520 Q 420,${620 - go(f, t.pull) * 60} ${lerp(290, 560, go(f, t.tie))},${lerp(520, 470, go(f, t.tie))}`} stroke={C.paper} strokeWidth={8} fill="none" />}
          {f >= t.pull - 8 && <g transform={`translate(0 ${(1 - go(f, t.pull - 8, 12, outBack)) * 120})`}><path d={at0(BABY, 0, 500, 0.95)} fill={C.paper} style={{clipPath: 'inset(0 0 0 0)'}} /></g>}
        </g>}
        <g transform={f < t.pot ? `translate(${X[0]} 575) scale(${pop}) translate(${-X[0]} -575)` : undefined}><g style={{display: f >= t.pot + 32 && f < t.box ? 'none' : undefined}}><Act a={A} sq={squash(f, t.pot + 18, 0.12) * (f < t.box ? 1 : 0) + squash(f, t.box + 18, 0.1) * (f < t.ppl ? 1 : 0)} /></g></g>
        {f >= t.pot + 32 && f < t.box + 2 && <Ink d={at0(POT, X[1] + roll, 700)} fill={STEEL} />}
        {/* box tape + label, bricks */}
        {f >= t.box + 18 && <g opacity={go(f, t.box + 18, 8)}><rect x={X[2] - 34} y={380} width={68} height={150} fill="#e8c48c" /><rect x={X[2] - 260} y={516} width={520} height={5} fill="#8a5a28" /></g>}
        {f >= t.wall + 14 && Array.from({length: 7}, (_, r) => <g key={r} opacity={go(f, t.wall + 14 + r, 6)}><rect x={X[3] - 620} y={330 + r * 67} width={1240} height={6} fill="#43362f" />{Array.from({length: 8}, (_, c) => <rect key={c} x={X[3] - 620 + c * 155 + (r % 2 ? 77 : 0)} y={330 + r * 67} width={6} height={67} fill="#43362f" />)}</g>)}
      </svg>
      {f < t.ice + 4 && <Tag f={f} at={cue('خلص') - 6} x={X[0]} y={520} t="خلص الأكل؟" size={130} />}
      <Tag f={f} at={t.sugar} x={X[0]} y={235} t="تلج… وسكر" />
      <Tag f={f} at={t.tie} x={X[1]} y={190} t="عرباية يوناس" />
      <Tag f={f} at={t.box + 14} x={X[2]} y={640} t="مساعدات" size={64} color="#5a3410" />
      <Tag f={f} at={t.leb} x={X[2] + 330} y={235} t="أنا لبناني" size={62} bg="#1c3565" />
      <Tag f={f} at={t.syr} x={X[2] - 330} y={235} t="أنا سوري" size={62} color={C.night} bg={C.orange} />
      <Tag f={f} at={t.wall + 8} x={X[3]} y={215} t="كأنهم حيطة" />
    </AbsoluteFill>
  );
};
export const Ep7Board: React.FC = () => {
  const cue = useCue();
  return <Page samples={7} over={<><Line text="الإشي الوحيد اللي علّموه ياه أهله" y={180} size={80} from={cue('الوحيد') - 10} hi="أهله" /><Sfx at={cue('تلج') - 4} src="pop" /><Sfx at={cue('لوح')} src="whoosh_soft" /><Sfx at={cue('طنجرة')} src="pop_low" /><Sfx at={cue('منظمة')} src="whoosh_soft" /><Sfx at={cue('حاله')} src="pop_hi" /><Sfx at={cue('والناس')} src="whoosh_soft" /><Sfx at={cue('حيطة') - 4} src="paper_slap" v={0.7} /><Sfx at={cue('ولما')} src="whoosh_soft" v={0.5} /></>}><BoardStage /></Page>;
};

// ---------- c5-6/7: the hospital door and the missing paper ----------
const DOOR = '#2a52a8', CROSS = 'M -26,-156 L 26,-156 L 26,-104 L 78,-104 L 78,-52 L 26,-52 L 26,0 L -26,0 L -26,-52 L -78,-52 L -78,-104 L -26,-104 Z';
const DoorStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame();
  const c = {w: cue('طفلة') - 5, door: cue('لباب') - 6, x: cue('المستشفى') - 2, no: cue('دخلوها') - 12, paper: cue('أوراق') - 8, same: cue('نفس') - 4, two: cue('منعت') - 4};
  const A = useActor(() => [{at: 0, len: 1, body: solid(rr(760, 250, 26)), x: 960, y: 665, fill: C.orange}, {at: c.w, len: 14, body: word('طفلة', 430), x: 960, y: 650, fill: C.orange, spread: 8}, {at: c.door, len: 17, body: solid(rr(430, 780, 10)), x: 960, y: 900, fill: DOOR, spread: 6}, {at: c.paper, len: 17, body: solid(shape(PAPER)), x: 960, y: 880, rot: -2, fill: C.paper}, {at: c.same, len: 17, body: word('نفس الورقة', 300), x: 960, y: 520, fill: C.paper, spread: 11}], []);
  const B = useActor(() => [{at: c.x, len: 1, body: solid(shape('M -16,-32 A 16,16 0 0 1 16,-32 A 16,16 0 0 1 -16,-32 Z')), x: 960, y: 330, fill: C.paper}, {at: c.x + 2, len: 12, body: solid(shape(CROSS)), x: 960, y: 370, fill: C.paper}, {at: c.no, len: 10, body: solid(rr(700, 210, 20)), x: 960, y: 640, rot: -7, fill: C.orange}, {at: c.no + 13, len: 13, body: word('ممنوع', 250), x: 960, y: 620, rot: -7, fill: C.orange, spread: 7}, {at: c.paper + 2, len: 14, body: solid(rr(300, 26, 10)), x: 960, y: 420, rot: -2, fill: C.orange, spread: 4}, {at: c.same + 2, len: 14, body: solid(rr(560, 18, 9)), x: 960, y: 650, fill: C.orange}], []);
  const pn = go(f, c.door + 16, 10) * (1 - go(f, c.paper - 6, 6)), ln = go(f, c.paper + 16, 10) * (1 - go(f, c.same - 5, 5));
  const sh = f >= c.no + 9 && f < c.no + 24 ? Math.exp(-(f - c.no - 9) / 3) * Math.sin((f - c.no - 9) * 2.3) * 10 : 0;
  return <Cam><g transform={`translate(0 ${sh})`}>
    <g opacity={go(f, 2, 8)}><Act a={A} /></g>
    {pn > 0 && <g opacity={pn}>{[0, 1].map((i) => <rect key={i} x={795} y={i ? 540 : 170} width={330} height={i ? 320 : 310} rx={8} fill="none" stroke="#1c3b80" strokeWidth={8} />)}<circle cx={1130} cy={515} r={15} fill={C.paper} /></g>}
    {ln > 0 && <g transform="rotate(-2 960 540)">{[0, 1, 2, 3].map((i) => <rect key={i} x={1170 - 420 * ln} y={510 + i * 74} width={420 * ln * [1, 0.8, 1, 0.6][i]} height={12} rx={6} fill="#b9b5aa" />)}</g>}
    <Act a={B} sq={squash(f, c.no + 10, 0.14) * (f < c.no + 13 ? 1 : 0)} />
  </g></Cam>;
};
export const Ep7Door: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(); const a = cue('زين') - 4, b = cue('أخته') - 4;
  const card = (at: number, x: number, n: string, t: string) => { const e = go(f, at, 14, outBack); return e > 0 && <div dir="rtl" style={{position: 'absolute', left: x, top: 800, transform: `translate(-50%,-50%) translateY(${(1 - go(f, at)) * 90}px)`, opacity: go(f, at, 6), width: 620, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 60, color: C.paper}}>{n} <span style={{color: C.mist, fontWeight: 700}}>{t}</span></div>; };
  return <Page over={<>{card(a, 1330, 'زين', 'ما سافر')}{card(b, 590, 'سحر', 'ما عاشت')}<Sfx at={cue('طفلة')} src="pop" /><Sfx at={cue('لباب')} src="whoosh_soft" /><Sfx at={cue('دخلوها') - 3} src="paper_slap" v={0.8} /><Sfx at={cue('أوراق') - 6} src="paper_rip" /><Sfx at={cue('نفس')} src="whoosh_soft" /></>}><DoorStage /></Page>;
};

// ---------- c6-10/11: the film's question ----------
const QStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(); const q = cue('سؤال') - 5, s = cue('إذا') - 14;
  const A = useActor(() => [{at: q - 16, len: 1, body: solid(rr(700, 240, 24)), x: 960, y: 560, fill: C.orange}, {at: q, len: 14, body: word('سؤال', 420), x: 960, y: 540, fill: C.orange, spread: 6}, {at: s, len: 18, body: solid(shape(SCALES)), x: 960, y: 590, fill: C.orange, spread: 6}], []);
  return <Cam><g transform={`translate(0 ${f < q ? (1 - go(f, q - 16, 11, outBack)) * -700 : 0}) rotate(${f > s + 20 ? Math.sin((f - s - 20) / 16) * 2.2 : 0} 960 100)`}><Act a={A} /></g></Cam>;
};
export const Ep7Question: React.FC = () => { const cue = useCue(), f = useCurrentFrame(); const o = 1 - go(f, cue('سؤال') - 20, 9); return <Page over={<>{o > 0 && <div style={{opacity: o, transform: `translateY(${(1 - o) * 160}px)`}}><Line text="والقاضي ما لقى جواب" y={480} size={120} /></div>}<Line text="إذا مش قادر تأمّن حياة كريمة… صح تجيبهم؟" y={760} size={92} from={cue('إذا') - 4} hi="صح تجيبهم؟" /><Sfx at={cue('سؤال')} src="pop" /><Sfx at={cue('إذا') - 12} src="whoosh_soft" /></>}><QStage /></Page>; };

// ---------- c7-2/3: the question and one word ----------
const NoStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(); const n = cue('لأ') - 5;
  const A = useActor(() => [{at: n - 14, len: 1, body: solid(rr(40, 40, 18)), x: 960, y: -60, fill: C.orange}, {at: n - 12, len: 9, body: solid(rr(420, 300, 24)), x: 960, y: 640, fill: C.orange}, {at: n - 1, len: 13, body: word('لأ', 560), x: 960, y: 690, fill: C.orange, spread: 4}], [n]);
  return <Cam>{f >= n - 14 && <Act a={A} sq={squash(f, n - 4, 0.2) * (f < n ? 1 : 0)} />}</Cam>;
};
export const Ep7No: React.FC = () => { const cue = useCue(), f = useCurrentFrame(), n = cue('لأ'); const o = 1 - go(f, n - 20, 12); return <Page over={<><div style={{opacity: o, transform: `translateY(${(1 - o) * -120}px)`}}><Line text="إنت مبسوط إنك عايش؟" y={480} size={150} from={8} hi="مبسوط" /></div><Sfx at={n - 5} src="pop_low" v={0.7} /></>}><NoStage /></Page>; };

// ---------- c7-5/6: 150 million, one figure = one million, all become the red light ----------
const N150 = Array.from({length: 150}, (_, i) => ({x: 960 + ((i % 25) - 12) * 66, y: 470 + Math.floor(i / 25) * 82, r: ((i * 7919) % 150) / 150}));
const MillStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig();
  const a = cue('مية', 0) - 4, len = cue('طفل') - a, gone = cue('ومش') - 2, e = Math.max(gone + 26, D - 34);
  const kid = useMemo(() => toPath(shape(KID)), []), z = go(f, e, 20, fall);
  return <Cam z={0.03}>
    {N150.map((p, i) => { const u = go(f, a + (i / 150) * len, 9, outBack), g = go(f, gone + p.r * 16, 8); const m = interpolate(z, [p.r * 0.35, 0.65 + p.r * 0.35], [0, 1], cl); return u > 0 && m < 1 && <path key={i} d={kid} transform={`translate(${lerp(p.x, 1600, m)} ${lerp(p.y + 34, 130, m)}) scale(${0.235 * u * (1 - m * 0.6)})`} fill={C.orange} fillOpacity={1 - g * 0.9 * (1 - z)} stroke={C.orange} strokeWidth={g > 0 ? 9 : 0} strokeOpacity={g * 0.75} strokeDasharray="22 16" />; })}
    {z > 0.45 && <circle cx={1600} cy={130} r={46 * go(f, e + 11, 14, outBack)} fill="#ff2412" />}
  </Cam>;
};
export const Ep7Million: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig(); const a = cue('مية', 0) - 4, n = Math.round(150 * interpolate(f, [a, cue('طفل')], [0, 1], cl)); const o = 1 - go(f, D - 40, 10);
  const o1 = 1 - go(f, a - 12, 9); return <Page over={<div style={{opacity: o}}>{o1 > 0 && <div style={{opacity: o1, transform: `translateY(${(1 - o1) * -140}px)`}}><Line text="الورقة كمان حقيقية" y={480} size={130} hi="حقيقية" /></div>}{f >= a && <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 190, lineHeight: 1, color: C.paper}}>{n}</div>}<Line text="مليون طفل بالعالم… مش مسجّلين" y={325} size={66} from={cue('مليون') - 3} hi="مش مسجّلين" /><div style={{position: 'absolute', left: 60, top: 60, opacity: go(f, a, 12), fontFamily: F.ar, fontWeight: 700, fontSize: 30, color: C.mist}} dir="rtl">اليونيسف ٢٠٢٤ · تحت ٥ سنين</div><Sfx at={a} src="whoosh_soft" /></div>}><MillStage /></Page>;
};

// ---------- c8-2..c8-5: the empty certificate becomes his ID, and he smiles ----------
const IdStage: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame();
  const c = {id: cue('لهويته') - 8, face: cue('وجهه') - 6, frown: cue('مكشر') - 4, flash: cue('ابتسم') - 8, smile: cue('ابتسم') - 2, cit: cue('مواطن') - 4, name: cue('اسم') - 3, land: cue('وبلد') - 3};
  const A = useActor(() => [{at: 0, len: 1, body: solid(shape(PAPER)), x: 960, y: 880, rot: -2, fill: C.paper}, {at: c.id, len: 20, body: solid(rr(1180, 690, 34)), x: 960, y: 860, fill: C.paper}], []);
  const Q = useActor(() => [{at: 0, len: 1, body: word('؟', 260), x: 960, y: 640, rot: -2, fill: C.orange}, {at: c.id + 2, len: 16, body: solid(rr(420, 500, 16)), x: 1270, y: 780, fill: '#29488a', spread: 3}], []);
  const lay = go(f, c.id + 14, 14), head = go(f, c.id + 20, 16, outBack);
  // the mouth: straight, then a frown, then slowly the first smile
  const bend = lerp(lerp(2, -15, go(f, c.frown, 16)), 30, interpolate(f, [c.smile, c.smile + 34], [0, 1], {...cl, easing: out})), up = go(f, c.smile, 30);
  const ln = 1 - go(f, c.id - 5, 6), row = (y: number) => <rect x={1000 - 520 * lay} y={y} width={520 * lay} height={7} rx={3} fill="#c9c4b8" />;
  return <Cam z={0.09}>
    <g opacity={go(f, 1, 8)}><Act a={A} sq={squash(f, c.id + 19, 0.05)} /></g>
    {ln > 0 && <g opacity={ln} transform="rotate(-2 960 540)">{[0, 1].map((i) => <rect key={i} x={750} y={720 + i * 60} width={420 * [1, 0.7][i]} height={10} rx={5} fill="#b9b5aa" />)}</g>}
    <Act a={Q} />
    {head > 0 && <g><clipPath id="ph"><rect x={1060} y={280} width={420} height={500} rx={16} /></clipPath><g clipPath="url(#ph)"><g transform={`translate(1270 ${lerp(1000, 780, head) - up * 6})`}>
      <path d="M -190,60 C -190,-90 -120,-120 -50,-132 L 50,-132 C 120,-120 190,-90 190,60 Z" fill={C.orange} /><path d="M -44,-180 L 44,-180 L 50,-126 Q 0,-92 -50,-126 Z" fill="#b87a52" />
      <path d="M -108,-290 C -112,-170 -60,-150 0,-150 C 60,-150 112,-170 108,-290 C 104,-380 -104,-380 -108,-290 Z" fill="#cf9268" />
      <path d="M -120,-268 C -140,-400 -70,-436 0,-432 C 84,-436 140,-390 120,-268 C 104,-300 96,-330 70,-340 C 30,-322 -30,-326 -62,-342 C -92,-330 -106,-300 -120,-268 Z" fill="#2a1c18" />
      {[-46, 46].map((x) => <g key={x}><ellipse cx={x} cy={-262} rx={10} ry={(f % 96 > 92 ? 2 : 13) - up * 4} fill="#1c1210" /><path d={`M ${x - 24},${-296 - up * 5} Q ${x},${-304 - up * 9 + (1 - up) * go(f, c.frown, 14) * 10} ${x + 24},${-296 - up * 5 + (1 - up) * go(f, c.frown, 14) * (x < 0 ? 9 : -9) * -1}`} stroke="#2a1c18" strokeWidth={9} strokeLinecap="round" fill="none" /></g>)}
      <path d={`M -34,${-196 - bend * 0.25} Q 0,${-196 + bend} 34,${-196 - bend * 0.25}`} stroke="#5a2c1e" strokeWidth={9} strokeLinecap="round" fill="none" />
    </g></g></g>}
    {lay > 0 && <>{row(470)}{row(610)}{row(750)}</>}
  </Cam>;
};
export const Ep7Id: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(); const id = cue('لهويته') + 8, fl = cue('ابتسم') - 12;
  const T: React.FC<{at: number; y: number; k: string; v: string; hot?: boolean}> = ({at, y, k, v, hot}) => <><div dir="rtl" style={{position: 'absolute', right: 920, top: y, transform: 'translateY(-50%)', fontFamily: F.ar, fontWeight: 700, fontSize: 36, color: '#6b7488', opacity: go(f, id + 6, 10)}}>{k}</div><div dir="rtl" style={{position: 'absolute', right: 1095, top: y, transform: `translateY(-50%) translateY(${(1 - go(f, at, 14)) * 40}px)`, fontFamily: F.ar, fontWeight: 900, fontSize: 70, color: hot ? '#d95f00' : C.night, opacity: go(f, at, 6)}}>{v}</div></>;
  const warm = go(f, cue('ابتسم') - 2, 45);
  return <Page samples={6} under={<AbsoluteFill style={{opacity: warm, background: 'radial-gradient(circle at 66% 50%, rgba(255,170,80,.55), rgba(255,150,60,.16) 45%, transparent 78%)'}} />} over={<>
    <T at={cue('اسم') - 3} y={418} k="الاسم" v="زين" hot /><T at={cue('وبلد') - 3} y={558} k="الجنسية" v="لبناني" /><T at={cue('مواطن') - 4} y={698} k="الصفة" v="مواطن" />
    <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [fl, fl + 2, fl + 14], [0, 0.7, 0], cl)}} />
    <Sfx at={cue('لهويته') - 6} src="whoosh_soft" /><Sfx at={cue('اسم')} src="pop_low" v={0.3} /></>}><IdStage /></Page>;
};
