// Standalone Short 004 — «نسي اسمك… بس ما نسي الأغنية». One head at night with rooms inside: the lights go off, the music room stays on.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {Manifest} from '../lib/manifest';
import {lerp} from '../motion/morph';
import {go, r01} from '../motion/page';
import {Base, HEAD, O, Snd, Strike, Txt, useShort, Vec} from './ShortKit';
import mj from '../../episodes/solo-004-old-song/manifest.json';
export const SOLO004 = mj as unknown as Manifest;
const N0 = '#0A1436', N1 = '#1B2C66', WARM = '#FFC868', PAPER = '#FBF6EA';
const IC: Record<string, React.ReactNode> = {
  name: <><rect x={-34} y={-22} width={68} height={44} rx={8} /><path d="M -18,-4 L 18,-4 M -18,9 L 6,9" /></>, face: <><circle cy={-10} r={15} /><path d="M -26,30 C -24,8 24,8 26,30" /></>,
  key: <><circle cx={-16} r={13} /><path d="M -3,0 L 32,0 M 20,0 L 20,13 M 31,0 L 31,11" /></>, cal: <><rect x={-28} y={-24} width={56} height={50} rx={7} /><path d="M -28,-8 L 28,-8 M -13,-32 L -13,-20 M 13,-32 L 13,-20" /></>,
  home: <path d="M -30,2 L 0,-28 L 30,2 M -21,-6 L -21,28 L 21,28 L 21,-6" />, note: <><path d="M -12,24 L -12,-26 L 24,-34 L 24,14" /><ellipse cx={-22} cy={25} rx={12} ry={9} fill="currentColor" /><ellipse cx={14} cy={15} rx={12} ry={9} fill="currentColor" /></>};
const R: [string, number, number][] = [['name', -104, -98], ['face', 0, -98], ['key', 104, -98], ['cal', -104, 8], ['home', 0, 8], ['note', 104, 8]];
const Note: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} color={O} stroke={O} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">{IC.note}</g>;
export const Solo004: React.FC<{manifest: Manifest}> = ({manifest: m}) => {
  const f = useCurrentFrame(), {L, w, END} = useShort(m);
  const name = w(0, 'اسم'), song = w(0, 'اغنيه'), scan = w(2, 'دوروا'), pat = w(3, 'عشرين') - 6, few = w(3, 'المنطقه') , back = L[4].at - 6, off = w(4, 'بيطفي'), stay = w(4, 'غرفه'), two = w(5, 'يمكن'), ask = L[6].at - 5, loopT = END - 16;
  const lp = go(f, loopT, 14), grid = go(f, pat, 14) * (1 - go(f, back, 14)), T = (i: number) => (i === 0 ? name : off + 4 + (i - 1) * 9);
  const lit = (i: number) => { if (i === 5) return 1; const first = i === 0 ? 1 - go(f, name, 10) : 1; const rel = i === 0 ? 0 : go(f, L[1].at, 20); const night = i === 0 ? 1 : go(f, T(i), 9); const v = i === 0 ? first : 1 - Math.max(rel * 0.25, night); return Math.max(v, lp); };
  const sing = (a: number, b: number) => (f > a && f < b ? 1 : 0), notes = sing(song, L[1].at + 10) || sing(stay, L[6].at) || sing(two, END);
  const pulse = 0.5 + 0.5 * Math.sin(f / 5), son = go(f, two, 16) * (1 - lp), hx = lerp(510, 640, son * (1 - go(f, ask, 12))), hy = lerp(775, 815, go(f, ask, 14) * (1 - lp)), hs = lerp(1.72, 1.3, Math.max(son, go(f, ask, 14)) * (1 - lp));
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 48% 38%, ${N1}, ${N0} 72%)`, overflow: 'hidden'}}>
      <Vec>{Array.from({length: 46}, (_, i) => <circle key={i} cx={r01(i) * 1080} cy={r01(i + 50) * 1250} r={1.5 + r01(i + 9) * 2.6} fill="#fff" opacity={0.18 + 0.4 * Math.abs(Math.sin(f / 30 + i))} />)}</Vec>
      <Vec o={1 - grid}>
        {son > 0 && f < ask + 12 && <g transform={`translate(${lerp(-200, 215, son)} 850) scale(0.92)`} opacity={1 - go(f, ask, 10)}><path d={HEAD} fill={O} /></g>}
        <g transform={`translate(${hx} ${hy}) scale(${hs})`}><path d={HEAD} fill="#27397C" stroke="#4D63B4" strokeWidth={5} />
          {R.map(([k, x, y], i) => { const a = lit(i), hot = i === 5, g = hot ? (f > song ? 0.35 + 0.65 * pulse : 0.2) : 0; return <g key={k} transform={`translate(${x} ${y})`}>
            {hot && <circle r={74} fill={O} opacity={0.35 * g} />}<rect x={-45} y={-45} width={90} height={90} rx={14} fill={hot && f > song ? O : WARM} opacity={a} /><rect x={-45} y={-45} width={90} height={90} rx={14} fill="#111C48" opacity={1 - a} stroke="#4D63B4" strokeWidth={3} />
            <g transform="scale(.86)" color={a > 0.5 ? '#13224A' : '#3C4F96'} stroke={a > 0.5 ? '#13224A' : '#3C4F96'} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">{IC[k]}</g></g>; })}
          {f > scan && f < pat && <rect x={-250} y={-240 + ((f - scan) * 7) % 440} width={500} height={5} fill={PAPER} opacity={0.9} />}
        </g>
        {notes > 0 && [0, 1, 2].map((i) => { const t = ((f + i * 22) % 66) / 66; return <Note key={i} x={hx + 330 * hs / 1.72 + t * 90 + Math.sin(t * 8 + i) * 22} y={hy + 60 - t * 330} s={0.7 + t * 0.6} o={Math.sin(t * Math.PI)} />; })}
      </Vec>
      {grid > 0 && <Vec o={grid}>{Array.from({length: 20}, (_, i) => { const e = go(f, pat + i * 1.5, 9), x = 170 + (i % 5) * 168, y = 480 + Math.floor(i / 5) * 185; return <g key={i} transform={`translate(${x} ${y}) scale(${0.33 * e})`}><path d={HEAD} fill="#27397C" />{R.slice(0, 5).map(([k, a, b], j) => <rect key={k} x={a - 42} y={b - 42} width={84} height={84} rx={12} fill={WARM} opacity={0.12 + 0.35 * r01(i * 5 + j)} />)}<rect x={62} y={-34} width={84} height={84} rx={12} fill={O} opacity={0.35 + 0.65 * go(f, few, 10)} />{f > few && <rect x={48} y={-48} width={112} height={112} rx={20} fill="none" stroke={O} strokeWidth={10} opacity={0.4 + 0.6 * pulse} />}</g>; })}</Vec>}
      <Txt y={195} t="نسي اسمك…" s={112} out={L[1].at - 4} /><Txt y={330} t="بس ما نسي الأغنية" s={88} c={O} out={L[1].at - 4} />
      <Txt y={235} at={L[1].at} out={L[2].at - 4} t="كيف؟" s={170} c={O} />
      <Txt y={230} at={L[2].at} out={pat - 4} t="وين بتعيش الأغاني القديمة؟" s={70} /><Txt y={250} at={pat} out={back - 2} t="20 مريض زهايمر" s={92} /><Txt y={1185} at={few} out={back - 2} t="من أقل المناطق اللي صغرت" s={56} c={O} />
      <Txt y={230} at={back + 6} out={stay - 6} t="الذاكرة بيت" s={110} /><Txt y={230} at={stay} out={L[5].at - 4} t="هالغرفة بتضل ضاوية" s={86} c={O} />
      <Txt x={500} y={190} at={w(5, 'بتعالج')} out={two - 4} t="علاج" s={84} /><Txt x={500} y={310} at={w(5, 'بترجع')} out={two - 4} t="بترجّع الذاكرة" s={84} />
      <Vec><Strike x1={390} x2={610} y={196} at={w(5, 'بتعالج') + 7} out={two - 4} /><Strike x1={260} x2={740} y={316} at={w(5, 'بترجع') + 7} out={two - 4} /></Vec>
      <Txt y={250} at={w(5, 'دقيقتين')} out={ask - 2} t="دقيقتين" s={150} c={O} />
      <Txt y={200} at={w(6, 'بتعرفني')} out={loopT} t="«بتعرفني؟»" s={92} c="#A9B6DE" /><Vec><Strike x1={290} x2={710} y={210} at={w(6, 'اساله')} out={loopT} /></Vec>
      <Txt y={400} w={880} at={w(6, 'شو')} out={loopT} t="«شو كنت تسمع وإنت صغير؟»" s={92} c="#13224A" bg={O} />
      {f > loopT + 5 && <><Txt y={195} at={loopT + 5} t="نسي اسمك…" s={112} /><Txt y={330} at={loopT + 7} t="بس ما نسي الأغنية" s={88} c={O} /></>}
      <Snd at={name} s="click" /><Snd at={song} s="pop" /><Snd at={L[1].at} s="whoosh_soft" v={0.3} /><Snd at={scan} s="scan" v={0.3} /><Snd at={pat} s="pop_low" /><Snd at={few} s="pop_hi" v={0.35} />{[1, 2, 3, 4].map((i) => <Snd key={i} at={T(i)} s="click" v={0.5} />)}<Snd at={w(6, 'شو')} s="pop" />
      <Base m={m} band="#060C24" music="reflective" vol={0.15} />
    </AbsoluteFill>
  );
};
