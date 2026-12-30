// Episode 9, the rest: Phil's loop, Mahfouz, the honest part about late starters, and the closing pages. Same notebook.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {lerp, outBack} from './morph';
import {Photo} from './Ep9b';
import {useCue} from './Kinetic';
import {cl, DEEP, go, INK, PAGE, PALE, Paper, Pen, Person, r01, Say, Sfx, T} from './page';

const GREY = '#6B6F7E', CARD = '#FFFDF6', SH = '12px 18px 0 rgba(11,21,48,.22)', BLUE = '#7A8CB5';
const Svg: React.FC<{children: React.ReactNode; o?: number}> = ({children, o = 1}) => <svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible', opacity: o}}>{children}</svg>;
const Box: React.FC<{x: number; y: number; w: number; h?: number; at: number; t: string; s?: number; bg?: string; c?: string; r?: number; o?: number}> = ({x, y, w, h = 130, at, t, s = 60, bg = CARD, c = INK, r = 0, o = 1}) => { const f = useCurrentFrame(), e = go(f, at, 12, outBack); return e > 0 ? <div dir="rtl" style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `translate(-50%,-50%) scale(${e}) rotate(${r}deg)`, background: bg, color: c, borderRadius: 22, boxShadow: SH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: s, lineHeight: 1.25, paddingBottom: s * 0.16, boxSizing: 'border-box', whiteSpace: 'nowrap', opacity: o}}>{t}</div> : null; };
const Clock: React.FC<{x: number; y: number; r: number; t: number; fill?: string}> = ({x, y, r, t, fill = CARD}) => <g transform={`translate(${x} ${y})`}><circle r={r} fill={fill} stroke={INK} strokeWidth={r * 0.09} />{[0, 90, 180, 270].map((a) => <rect key={a} x={-r * 0.03} y={-r * 0.86} width={r * 0.06} height={r * 0.16} fill={INK} transform={`rotate(${a})`} />)}<path d={`M 0,0 L 0,${-r * 0.72}`} stroke={DEEP} strokeWidth={r * 0.07} strokeLinecap="round" transform={`rotate(${t * 360})`} /><path d={`M 0,0 L 0,${-r * 0.48}`} stroke={INK} strokeWidth={r * 0.1} strokeLinecap="round" transform={`rotate(${t * 30})`} /><circle r={r * 0.08} fill={INK} /></g>;
const Cape: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => { const w = Math.sin(f / 6) * 4; return <g><path transform={`translate(${x} ${y}) scale(${s})`} d={`M -17,-68 C -34,-44 ${-50 + w},-16 ${-58 + w * 1.6},2 L ${-32 + w},-5 L -14,4 L 17,-68 Z`} fill={C.orange} stroke={DEEP} strokeWidth={1.6} strokeLinejoin="round" /><Person x={x} y={y} s={s} fill={INK} /></g>; };

/** c3-7: the yearly card is a gift for the better me */
export const Ep9Buy: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), pay = cue('دفع') - 6, not = cue('ما') - 4, buy = cue('نسخه') - 6, go2 = cue('هي') - 6, e = go(f, buy, 18), t = go(f, go2, 22);
  return <AbsoluteFill><Paper margin={false} /><Svg>
    <Person x={1430} y={850} s={3.4} fill={INK} /><g opacity={e} transform={`translate(${(1 - e) * -260} 0)`}><Cape x={500} y={850} s={3.8} f={f} /></g>
    <g transform={`translate(${lerp(1110, 800, t)} ${610 - Math.sin(t * Math.PI) * 170}) rotate(${lerp(-6, 6, t)}) scale(${go(f, pay, 12, outBack)})`}><rect x={-230} y={-115} width={460} height={230} rx={24} fill={DEEP} /><rect x={-230} y={-123} width={460} height={230} rx={24} fill={C.orange} /><T x={0} y={-20} s={62}>اشتراك النادي</T><T x={0} y={62} s={56}>سنة كاملة</T></g>
    <T x={1430} y={430} s={62}>إنت</T><T x={500} y={385} s={62} o={e}>النسخة الأحسن منك</T></Svg>
    {f > not && f < buy && <Say text="رياضة؟" x={500} y={560} w={700} size={150} from={cue('رياضه') - 4} color={GREY} />}
    <Sfx at={pay} src="paper_slap" v={0.5} /><Sfx at={buy} src="whoosh_soft" /><Sfx at={go2} src="whoosh_soft" v={0.4} /></AbsoluteFill>;
};
/** c5-6: no tomorrow, no bill */
export const Ep9Free: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = [cue('اكل') - 4, cue('ولعب') - 4, cue('وسرق') - 4, cue('وضحك') - 4], none = cue('يحاسبه') - 14, rip = Math.max(0, f - none - 14);
  const ic = [<g key={0}><circle r={92} fill="#D99A4E" stroke={INK} strokeWidth={9} /><path d="M -92,0 A 92 92 0 0 1 92,0 Q 70,30 46,6 Q 20,34 -6,8 Q -34,36 -58,10 Q -78,26 -92,0 Z" fill={C.orange} /><circle r={30} fill={CARD} stroke={INK} strokeWidth={9} /></g>,
    <g key={1}><circle r={92} fill={INK} /><circle cx={-20} cy={-34} r={12} fill={PAGE} /><circle cx={18} cy={-40} r={12} fill={PAGE} /><circle cx={4} cy={-6} r={12} fill={PAGE} /></g>,
    <g key={2}><path d="M -34,-58 L 34,-58 C 116,10 104,92 60,92 L -60,92 C -104,92 -116,10 -34,-58 Z" fill="#B98B4A" stroke={INK} strokeWidth={9} /><path d="M -44,-92 L 44,-92 L 30,-58 L -30,-58 Z" fill="#B98B4A" stroke={INK} strokeWidth={9} /><T x={0} y={54} s={92} en>$</T></g>,
    <g key={3}><circle r={92} fill={C.orange} stroke={INK} strokeWidth={9} /><path d="M -52,-18 Q -36,-44 -20,-18 M 20,-18 Q 36,-44 52,-18" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" /><path d="M -54,16 L 54,16 Q 40,72 0,72 Q -40,72 -54,16 Z" fill={INK} /></g>];
  return <AbsoluteFill><Paper margin={false} /><Svg>{ic.map((g, i) => <g key={i} transform={`translate(${1500 - i * 360} ${470 + 10 * Math.sin(f / 9 + i)}) scale(${1.25 * go(f, a[i], 12, outBack)}) rotate(${(i % 2 ? 1 : -1) * 5})`}>{g}</g>)}</Svg>
    <Say text="ما في بكرا؟ انبسط!" y={190} size={96} from={cue('انبسط') - 6} hi="انبسط!" />
    <div style={{transform: `translateY(${rip * rip * 1.2}px) rotate(${rip * 0.8}deg)`}}><Box x={960} y={730} w={760} h={150} at={none - 4} t="فاتورة بكرا" s={84} bg={INK} c={PAGE} /></div>
    {a.map((x, i) => <Sfx key={i} at={x} src="pop" v={0.5} />)}<Sfx at={none + 14} src="paper_rip" v={0.5} /></AbsoluteFill>;
};
/** c5-8, c5-9: three at the bar */
export const Ep9Bar: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), two = cue('اتنين') - 6, q: [string, number][] = [['نفس المكان', cue('المكان') - 6], ['كل يوم زي اللي قبله', cue('زي') - 6], ['وما إشي بيفرق', cue('بيفرق') - 8]], look = cue('طلع') - 4, say = cue('هاي') - 5, z = go(f, look, 20), dim = go(f, look, 12);
  return <AbsoluteFill style={{background: PAGE}}><div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.32 * z})`, transformOrigin: '22% 72%'}}><Paper margin={false} /><Svg>
    <path d="M 960,-20 L 960,110" stroke={INK} strokeWidth={6} /><path d="M 900,150 Q 960,60 1020,150 Z" fill={INK} /><path d="M 900,150 L 620,760 L 1300,760 L 1020,150 Z" fill={C.orange} opacity={0.1} />
    <Person x={1340} y={790} s={3.5} fill={INK} o={1 - 0.6 * dim} />{[840, 440].map((x, i) => <Person key={x} x={x} y={790} s={3.5 * go(f, two + i * 5, 12, outBack) + 0.001} fill={BLUE} o={i === 0 ? 1 - 0.6 * dim : 1} />)}
    <rect x={160} y={740} width={1600} height={46} rx={16} fill={DEEP} /><rect x={210} y={786} width={1500} height={300} fill={INK} />
    {[1180, 680, 290].map((x) => <g key={x} transform={`translate(${x} 740)`}><rect x={-32} y={-84} width={64} height={84} rx={8} fill="#E8B64C" stroke={INK} strokeWidth={7} /><rect x={-32} y={-96} width={64} height={24} rx={10} fill={CARD} stroke={INK} strokeWidth={6} /></g>)}</Svg></div>
    {f < look + 8 && <div style={{opacity: 1 - dim}}>{q.map(([t, a], i) => <Box key={t} x={[1560, 960, 380][i]} y={250} w={[400, 620, 450][i]} at={a} t={t} s={60} r={[1.5, -1, 1.2][i]} />)}</div>}
    <Box x={1180} y={330} w={960} h={210} at={say} t="«هاي حياتي بالزبط»" s={104} bg={C.orange} />
    <Sfx at={two} src="pop_low" />{q.map(([, a], i) => <Sfx key={i} at={a} src="pop" v={0.45} />)}<Sfx at={say} src="pop_low" v={0.7} /></AbsoluteFill>;
};
/** c5-10, c5-11: the day as a loop, then the year as a loop */
export const Ep9Replay: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), it: [string, number][] = [['منبّه', cue('منبه') - 5], ['دوام', cue('ودوام') - 5], ['تلفون', cue('وتلفون') - 5], ['نوم', cue('ونوم') - 5]], press = cue('كبس') - 6, yr = cue('ناس') - 6, ten = cue('عشر') - 4, p = go(f, yr, 14), spin = Math.max(0, f - press) ** 1.7 * 0.12, P: [number, number][] = [[960, 210], [1390, 470], [960, 730], [530, 470]];
  const on = f < press ? -1 : Math.floor(spin / 22) % 4, k = Math.min(9, Math.floor(Math.max(0, f - yr - 8) / Math.max(4, (ten + 20 - yr) / 10)));
  return <AbsoluteFill><Paper margin={false} />
    {p < 1 && <div style={{opacity: 1 - p}}><Svg><circle cx={960} cy={470} r={260} fill="none" stroke={PALE} strokeWidth={16} strokeDasharray="34 26" transform={`rotate(${spin} 960 470)`} />
      <g transform={`translate(960 470) scale(${go(f, press - 12, 12, outBack) * (1 - 0.18 * Math.max(0, 1 - Math.abs(f - press - 3) / 4))})`}><circle r={118} fill={INK} /><g transform={`rotate(${spin})`} fill="none" stroke={C.orange} strokeWidth={18} strokeLinecap="round"><path d="M 46,-34 A 58 58 0 1 0 57,12" /><path d="M 52,-66 L 48,-30 L 12,-38" strokeLinejoin="round" /></g></g></Svg>
      {it.map(([t, a], i) => <Box key={t} x={P[i][0]} y={P[i][1]} w={330} h={150} at={a} t={t} s={80} bg={on === i ? C.orange : CARD} />)}</div>}
    {p > 0 && <div style={{opacity: p}}>{Array.from({length: k + 1}, (_, i) => <div key={i} style={{position: 'absolute', left: 960 + (i - k) * 13, top: 480 + (k - i) * -9, width: 760, height: 560, transform: 'translate(-50%,-50%)', background: CARD, borderRadius: 26, boxShadow: '6px 9px 0 rgba(11,21,48,.18)', textAlign: 'center', color: INK}}><div style={{height: 84, background: INK, borderRadius: '26px 26px 0 0'}} /><div style={{fontFamily: F.en, fontWeight: 800, fontSize: 190, lineHeight: 1.35}}>{2017 + i}</div><div dir="rtl" style={{fontFamily: F.ar, fontWeight: 900, fontSize: 76, color: DEEP}}>نفس السنة</div></div>)}</div>}
    {it.map(([, a], i) => <Sfx key={i} at={a} src="pop" v={0.5} />)}<Sfx at={press} src="click" v={0.8} /><Sfx at={yr} src="whoosh_soft" />{Array.from({length: 9}, (_, i) => <Sfx key={`y${i}`} at={yr + 8 + (i + 1) * Math.max(4, (ten + 20 - yr) / 10)} src="click" v={0.4} />)}</AbsoluteFill>;
};
/** c5-12, c5-13: all the time in the world, and it did not help */
export const Ep9Clocks: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = 6, no = cue('نفعه') - 6, w = cue('المشكله') - 6, d = Math.max(0, f - no);
  return <AbsoluteFill><Paper margin={false} /><Svg o={1 - go(f, w, 10)}>{Array.from({length: 32}, (_, i) => { const x = 180 + (i % 8) * 223, y = 170 + Math.floor(i / 8) * 175, e = go(f, a + (Math.hypot(x - 960, y - 520) / 40) * 2.4, 12, outBack), g = Math.max(0, d - r01(i) * 14); return <g key={i} transform={`translate(${x} ${y + g * g * 0.9}) rotate(${g * (r01(i + 3) - 0.5) * 6}) scale(${e})`}><Clock x={0} y={0} r={74} t={f / 40 + r01(i) * 9} fill={i % 5 === 2 ? C.orange : CARD} /></g>; })}</Svg>
    {f >= w && <Say text="المشكلة عمرها ما كانت الوقت" y={460} size={134} w={1500} from={w} hi="الوقت" />}
    <Sfx at={a} src="tape" v={0.35} /><Sfx at={no} src="whoosh_soft" /></AbsoluteFill>;
};
/** c5-18: what he learned */
export const Ep9Skills: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = [cue('يعزف') - 5, cue('وينحت') - 5, cue('ويحكي') - 5], help = cue('يساعد') - 8, h = go(f, help, 14), t = ['بيانو', 'نحت تلج', 'فرنسي'];
  const ic = [<g key={0}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-125 + i * 50} y={-90} width={50} height={180} rx={6} fill={CARD} stroke={INK} strokeWidth={6} />)}{[0, 1, 3].map((i) => <rect key={i} x={-91 + i * 50} y={-90} width={32} height={104} rx={4} fill={INK} />)}</g>,
    <g key={1} transform="translate(0 4)"><path d="M -100,86 L -100,30 C -70,64 -20,62 10,34 C 34,10 -10,-10 6,-54 C 20,-92 76,-92 78,-52 L 116,-40 L 74,-30 C 58,0 104,20 92,60 L 84,86 Z" fill="#CFE2F5" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><circle cx={48} cy={-56} r={6} fill={INK} /></g>,
    <g key={2}><rect x={-130} y={-80} width={260} height={134} rx={30} fill={INK} /><path d="M -60,50 L -80,96 L -20,52 Z" fill={INK} /><T x={0} y={14} s={58} en fill={PAGE}>Bonjour</T></g>];
  return <AbsoluteFill><Paper margin={false} />{ic.map((g, i) => { const e = go(f, a[i], 12, outBack); return e > 0 && <div key={i} style={{position: 'absolute', left: 1470 - i * 510, top: lerp(460, 330, h), width: 440, height: 470, transform: `translate(-50%,-50%) scale(${e * lerp(1, 0.72, h)}) rotate(${(i - 1) * 2}deg)`, background: '#FFFDF6', boxShadow: SH, borderRadius: 14}}><svg width={440} height={330} viewBox="-220 -165 440 330">{g}</svg><div dir="rtl" style={{textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 68, color: INK, marginTop: -24}}>{t[i]}</div></div>; })}
    <Svg><g opacity={h}>{Array.from({length: 9}, (_, i) => <Person key={i} x={400 + i * 140} y={840} s={1.55 * go(f, help + i * 2, 10, outBack) + 0.001} fill={i === 4 ? C.orange : BLUE} />)}</g></Svg>
    {a.map((x, i) => <Sfx key={i} at={x} src="paper_slap" v={0.45} />)}<Sfx at={help} src="pop" /></AbsoluteFill>;
};
/** c5-19, c5-20: the one he could not save, then what is in your hands. Quiet on purpose. */
export const Ep9Hands: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), man = cue('ختيار') - 10, tr = cue('جرب') - 4, no = cue('قدر') - 6, les = cue('وهون') - 6, a = cue('مش') - 4, b = cue('اللي') - 4, p = go(f, les, 18), dark = go(f, man - 10, 24) * (1 - p), gone = go(f, no, 26);
  return <AbsoluteFill><Paper margin={false} /><AbsoluteFill style={{background: '#0C1530', opacity: 0.93 * dark}} />
    {p < 1 && <Svg o={1 - p}><path d="M 1210,250 L 1010,870 L 1410,870 Z" fill="#FFE0A6" opacity={0.16 * dark * (1 - gone)} /><path d="M 1210,870 L 1210,240 Q 1210,200 1250,200" fill="none" stroke="#56648C" strokeWidth={14} opacity={dark} />
      <g opacity={go(f, man, 18)}><Person x={1210} y={870} s={2.6} fill={BLUE} ghost={gone} /></g>{[0, 1, 2, 3].map((i) => { const e = go(f, tr + i * 13, 16), back = go(f, tr + i * 13 + 13, 9); return f > tr + i * 13 && f < no + 14 && <Person key={i} x={lerp(430, 1010, e)} y={870} s={2.6} fill={C.orange} o={(1 - back) * (i === 3 ? 1 : 0.8)} />; })}{f > no && <Person x={1010} y={870} s={2.6} fill={C.orange} o={go(f, no, 10)} />}</Svg>}
    {p > 0 && <div style={{opacity: p}}><Svg><circle cx={960} cy={480} r={lerp(180, 400, go(f, a, 20))} fill="none" stroke={PALE} strokeWidth={9} strokeDasharray="26 20" /><circle cx={960} cy={550} r={205 * go(f, b, 14, outBack)} fill={C.orange} /><T x={960} y={225} s={84} fill={GREY} o={go(f, a, 8)}>مش بإيدك</T><T x={960} y={578} s={92} o={go(f, b, 8)}>بإيدك</T></Svg></div>}
    <Sfx at={b} src="pop_low" v={0.6} /></AbsoluteFill>;
};
/** c6-2, c6-3: a government job by day, novels by night */
export const Ep9Mahfouz: React.FC<{photo?: string}> = ({photo}) => {
  const cue = useCue(), f = useCurrentFrame(), job = cue('موظف') - 5, night = cue('ويكتب') - 5, nob = cue('نوبل') - 6, wait = cue('ما', 1) - 4, n = go(f, night, 22), k = Math.max(0, f - night - 10) * 0.55;
  return <AbsoluteFill><Paper margin={false} /><AbsoluteFill style={{background: '#101B3F', opacity: 0.9 * n}} /><Svg>
    <circle cx={lerp(1560, 330, n)} cy={lerp(250, 1300, n)} r={92} fill={C.orange} /><g transform={`translate(${lerp(1700, 1560, n)} ${lerp(-200, 220, n)})`}><path d="M 30,-84 A 88 88 0 1 0 84,40 A 70 70 0 0 1 30,-84 Z" fill="#F6E3AE" /></g>
    <Person x={760} y={830} s={4} fill={n > 0.5 ? '#C6D0EA' : INK} /><rect x={420} y={770} width={1080} height={44} rx={12} fill={DEEP} /><rect x={470} y={814} width={40} height={110} fill={DEEP} /><rect x={1410} y={814} width={40} height={110} fill={DEEP} />
    <g opacity={go(f, job, 8) * (1 - n)}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={1110 + (i % 2) * 8} y={738 - i * 34} width={280} height={30} rx={5} fill={i % 2 ? '#A9B8D6' : CARD} stroke={INK} strokeWidth={5} />)}</g>
    <g opacity={n}>{Array.from({length: Math.min(9, Math.floor(k / 9) + 1)}, (_, i) => <g key={i} transform={`translate(${1220 + (r01(i) - 0.5) * 40} ${742 - i * 22}) rotate(${(r01(i + 4) - 0.5) * 5})`}><rect x={-150} y={-15} width={300} height={24} rx={4} fill={CARD} stroke={INK} strokeWidth={4} /></g>)}<path d="M 1010,770 L 1010,650 L 940,590" fill="none" stroke="#F6E3AE" strokeWidth={12} strokeLinecap="round" /><path d="M 940,590 L 780,770 L 1130,770 Z" fill="#F6E3AE" opacity={0.14} /></g></Svg>
    {photo && <Photo src={photo} x={330} y={520} at={8} name="نجيب محفوظ" w={400} r={-3} />}<div style={{opacity: 1 - n}}><Box x={1250} y={470} w={560} at={job} t="موظف حكومة" s={76} /></div><Box x={960} y={215} w={560} h={150} at={10} t="نجيب محفوظ" s={88} bg={C.orange} o={1 - go(f, nob - 4, 8)} />{f > nob - 3 && <Say text="نوبل للأدب 1988" x={900} y={215} w={1000} size={104} from={nob} color={PAGE} hi="1988" />}{f > wait && <Say text="ما استنى يفضى" x={1260} y={430} w={760} size={88} from={wait} color={PAGE} />}
    <Sfx at={job} src="paper_slap" v={0.5} /><Sfx at={night} src="whoosh_soft" /><Sfx at={nob} src="pop_hi" v={0.5} /></AbsoluteFill>;
};
/** c6-4, c6-5: the line of his writing stops, then learns to write again */
export const Ep9Hand: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig(), cut = cue('انطعن') - 2, hand = cue('الايد') - 6, back = cue('رجع') - 6, yrs = cue('سنين') - 4, kid = cue('وخطه') - 6;
  const line = (y: number, a: number, wob: number, seed: number) => { let d = `M 1640,${y}`; for (let i = 1; i <= 60; i++) d += ` L ${1640 - i * 22},${y + Math.sin(i * 1.25) * a + (r01(i + seed) - 0.5) * wob}`; return d; };
  const p = go(f, back, 14);
  return <AbsoluteFill><Paper margin={false} />
    {p < 1 && <Svg o={1 - p}><Pen d={line(360, 34, 6, 1)} e={interpolate(f, [4, cut], [0, 0.72], cl)} w={9} /><path d="M 706,360 L 320,360" stroke={DEEP} strokeWidth={9} strokeLinecap="round" opacity={go(f, cut, 8)} /><T x={960} y={620} s={150} en fill={GREY} o={go(f, 8, 10)}>1994</T><T x={960} y={760} s={76} o={go(f, hand, 10)}>إيده اللي بيكتب فيها</T></Svg>}
    {p > 0 && <div style={{opacity: p}}><Svg>{[0, 1, 2, 3, 4].map((i) => { const st = back + 10 + i * Math.max(18, (D - back - 60) / 5); return <Pen key={i} d={line(310 + i * 116, 34, [120, 92, 66, 44, 26][i], i * 7)} e={go(f, st, Math.max(18, (D - back - 60) / 5), (t) => t)} w={9} c={i === 4 ? DEEP : INK} />; })}</Svg><Box x={960} y={140} w={760} h={120} at={back + 6} t={f > yrs ? 'سنين' : 'نص ساعة، كل يوم'} s={70} bg={C.orange} /><Box x={400} y={800} w={560} at={kid} t="خط ولد بأول صف" s={60} r={-2} /></div>}
    <Sfx at={back + 8} src="tape" v={0.3} /><Sfx at={kid} src="pop" v={0.5} /></AbsoluteFill>;
};
/** c6-18, c6-19: the ones we never hear about, and the years behind the famous ones */
export const Ep9Honest: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), us = cue('هدول') - 5, many = cue('كتير') - 6, z = cue('وولا') - 6, ch = cue('تلاتين') - 6, co = cue('والكولونيل') - 4, all = cue('كل') - 5, p = go(f, z, 14);
  const bar = (y: number, at: number, w: number, n: string, t: string) => <g opacity={go(f, at, 6)}>{Array.from({length: Math.floor(w / 40)}, (_, i) => { const e = go(f, at + i * 1.1, 8); return <rect key={i} x={1370 - i * 40} y={y - 60} width={33} height={120 * e} rx={6} fill={f > all && i % 2 === Math.floor(f / 5) % 2 ? C.orange : '#8FA0BF'} />; })}<T x={1610} y={y + 22} s={62}>{n}</T><g transform={`translate(${1370 - w - 60} ${y})`}><circle r={54} fill={C.orange} stroke={DEEP} strokeWidth={8} /><path d="M -14,-24 L 24,0 L -14,24 Z" fill={INK} transform="scale(-1 1)" /></g><T x={1370 - w / 2} y={y + 118} s={50} fill={GREY}>{t}</T></g>;
  return <AbsoluteFill><Paper margin={false} />
    {p < 1 && <Svg o={1 - p}>{Array.from({length: 230}, (_, i) => { const x = 170 + (i % 23) * 72, y = 330 + Math.floor(i / 23) * 54, s = [60, 98, 131].includes(i); return <circle key={i} cx={x} cy={y} r={s ? 25 * go(f, us, 12, outBack) : 13 * go(f, many + r01(i) * 26, 8)} fill={s ? C.orange : PALE} stroke={s ? DEEP : 'none'} strokeWidth={5} />; })}</Svg>}
    {p < 1 && f > us && <div style={{opacity: 1 - p}}><Say text={f > many + 20 ? 'وهدول… ما سمعنا عنهم' : 'هدول سمعنا قصصهم'} y={210} size={94} from={us} color={f > many + 20 ? GREY : INK} /></div>}
    {p > 0 && <div style={{opacity: p}}><Svg>{bar(400, ch, 900, 'تشانغ', '30 سنة خبرة')}{bar(680, co, 700, 'الكولونيل', 'سنين بالمطبخ')}</Svg><Say text="ولا واحد بلّش من الصفر" y={200} size={96} from={z + 6} hi="الصفر" /></div>}
    <Sfx at={us} src="pop" /><Sfx at={many} src="tape" v={0.3} /><Sfx at={ch} src="tape" v={0.35} /><Sfx at={co} src="tape" v={0.35} /></AbsoluteFill>;
};
/** c6-20: today becomes yesterday */
export const Ep9Today: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('اليوم') - 5, y = cue('مبارح') - 5, w = cue('استنيت') - 5, s = go(f, cue('بيصير') - 4, 18), X = (i: number) => 960 + (i + s) * 520;
  const t = ['بكرا', 'اليوم', 'مبارح'], at = [w, a, y];
  return <AbsoluteFill><Paper margin={false} />{t.map((n, i) => { const on = i === 1, e = go(f, at[i], 12, outBack); return <div key={n} dir="rtl" style={{position: 'absolute', left: X(i - 1), top: 480, width: 440, height: 470, transform: `translate(-50%,-50%) scale(${e * (on ? lerp(1.08, 0.92, s) : i === 0 ? lerp(0.9, 1.05, s) : 0.9)})`, background: on ? (s > 0.5 ? '#D9CFB8' : C.orange) : CARD, borderRadius: 24, boxShadow: SH, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, color: on && s > 0.5 ? GREY : INK, overflow: 'hidden'}}><div style={{height: 80, background: INK}} /><div style={{fontSize: 120, lineHeight: '290px'}}>{on && s > 0.5 ? 'مبارح' : i === 0 && s > 0.5 ? 'اليوم' : n}</div></div>; })}
    <Box x={960} y={190} w={560} h={120} at={cue('متاخر') - 4} t="مش متأخر" s={72} bg={INK} c={PAGE} o={1 - go(f, w, 8)} />
    {at.map((x, i) => <Sfx key={i} at={x} src="pop" v={0.5} />)}<Sfx at={cue('بيصير') - 4} src="whoosh_soft" /></AbsoluteFill>;
};
/** c7-10: 7:04 is only a time; the word was the problem */
export const Ep9Word: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('سبعه') - 6, k = cue('كلمه') - 6, w = cue('خلص') - 5, p = go(f, k, 14), x = go(f, w + 22, 10);
  return <AbsoluteFill><Paper margin={false} /><div style={{position: 'absolute', left: 960, top: lerp(470, 235, p), transform: `translate(-50%,-50%) scale(${go(f, a, 12, outBack) * lerp(1, 0.42, p)})`, fontFamily: F.en, fontWeight: 800, fontSize: 380, lineHeight: 1, color: PAGE, background: INK, borderRadius: 50, padding: '40px 90px'}}>7:04</div>
    {f >= w && <><Say text="«خلص، راحت»" y={600} size={210} from={w} /><Svg><Pen d="M 1520,600 C 1200,560 760,660 400,596" e={x} c={DEEP} w={22} /></Svg></>}
    <Sfx at={a} src="click" v={0.6} /><Sfx at={w} src="pop_low" v={0.7} /><Sfx at={w + 22} src="tape" v={0.4} /></AbsoluteFill>;
};
/** c8-5: the page finally changes */
export const Ep9Feb3: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), t = cue('تلاته') - 6, e = go(f, t, 20, (x) => x * x), pg = (n: string, hot: boolean, st: React.CSSProperties) => <div dir="rtl" style={{position: 'absolute', inset: 0, background: CARD, borderRadius: 20, boxShadow: SH, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, color: INK, ...st}}><div style={{height: 104, background: hot ? C.orange : INK, borderRadius: '20px 20px 0 0'}} /><div style={{fontFamily: F.en, fontSize: 330, lineHeight: '390px'}}>{n}</div><div style={{fontSize: 104, color: DEEP, lineHeight: 1}}>شباط</div></div>;
  return <AbsoluteFill><Paper margin={false} /><div style={{position: 'absolute', left: 960, top: 480, width: 700, height: 680, transform: `translate(-50%,-50%) scale(${1 + 0.05 * go(f, t, 14, outBack)})`}}>{pg('3', true, {})}{e < 1 && pg('2', false, {transformOrigin: '10% 0', transform: `translate(${-e * 700}px,${e * 760}px) rotate(${-e * 50}deg)`})}</div>{f < t && <Svg>{[0, 1, 2].map((i) => <path key={i} d={`M ${1440 + i * 46},${400 - i * 34} Q ${1490 + i * 60},480 ${1440 + i * 46},${560 + i * 34}`} fill="none" stroke={C.orange} strokeWidth={13} strokeLinecap="round" opacity={0.3 + 0.7 * Math.abs(Math.sin(f / 6 - i))} />)}</Svg>}<Sfx at={t} src="paper_rip" v={0.6} /><Sfx at={t + 14} src="pop_hi" v={0.5} /></AbsoluteFill>;
};
