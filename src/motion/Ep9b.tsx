// Episode 9, chapters 2 to 7: the research and the late starters, all drawn on the same notebook page. No film clips here.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {lerp, out, outBack} from './morph';
import {useCue} from './Kinetic';
import {Blur, cl, DEEP, fmt, go, INK, loop, PAGE, PALE, Paper, Pen, Person, r01, Say, Sfx, T} from './page';

const GREY = '#6B6F7E', CARD = '#FFFDF6', SH = '12px 18px 0 rgba(11,21,48,.22)';
const lin = (t: number) => t;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}>{children}</svg>;
/** a side-view head. `x` marks the person as a stranger */
const HEAD = 'M -150,230 L -150,120 C -230,60 -240,-60 -190,-140 C -130,-235 60,-250 140,-160 C 185,-108 180,-60 176,-30 L 214,40 C 220,56 206,64 184,66 L 184,120 C 184,150 160,160 110,156 L 100,230 Z';
const Head: React.FC<{x: number; y: number; s?: number; fill?: string; flip?: boolean; dash?: number; o?: number; children?: React.ReactNode}> = ({x, y, s = 1, fill = INK, flip, dash = 0, o = 1, children}) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><g transform={flip ? 'scale(-1 1)' : undefined}><path d={HEAD} fill={fill} opacity={1 - dash} /><path d={HEAD} fill="none" stroke={PALE} strokeWidth={9} strokeDasharray="20 16" opacity={dash} /></g>{children}</g>;
const Tag: React.FC<{x: number; y: number; at: number; t: string; s?: number; bg?: string; c?: string}> = ({x, y, at, t, s = 60, bg = C.orange, c = INK}) => { const f = useCurrentFrame(), e = go(f, at, 11, outBack); return <div dir="rtl" style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${e})`, background: bg, color: c, borderRadius: 14, padding: `0 ${s * 0.45}px ${s * 0.2}px`, fontFamily: F.ar, fontWeight: 900, fontSize: s, lineHeight: 1.3, whiteSpace: 'nowrap', opacity: e > 0 ? 1 : 0}}>{t}</div>; };

/** c2-11, c2-12: imagine more, apply less */
export const Ep9Fantasy: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), ask = cue('قديش') - 6, back = cue('ورجعت') - 6, more = cue('تخيلوا') - 5, r = [cue('شغل', 0), cue('عروض') - 2, cue('ورواتبهم') - 2];
  const sl = interpolate(f, [ask + 6, ask + 30, ask + 48, ask + 70], [0.1, 0.55, 0.42, 0.95], {...cl, easing: out}), p = go(f, back, 16);
  r[0] = cue('شغل') - 2;
  return (
    <AbsoluteFill><Paper />
      {p < 1 && <AbsoluteFill style={{transform: `translateX(${p * 1920}px)`}}><Svg>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => { const e = go(f, 4 + i * 3, 12, outBack); return <g key={i} transform={`translate(${480 + i * 160} ${470 + (1 - e) * 400})`}><Person x={0} y={0} s={1.7} fill={INK} /><g transform="translate(0 -196)"><path d="M -56,0 L 0,-24 L 56,0 L 0,24 Z" fill={C.orange} stroke={DEEP} strokeWidth={4} /><path d="M 38,6 L 38,40" stroke={DEEP} strokeWidth={6} /></g></g>; })}
        <g opacity={go(f, ask, 10)}><T x={960} y={600} s={70}>قديش بتتخيّل حالك بشغل أحلامك؟</T><rect x={460} y={690} width={1000} height={30} rx={15} fill={PALE} /><rect x={1460 - 1000 * sl} y={690} width={1000 * sl} height={30} rx={15} fill={C.orange} /><circle cx={1460 - 1000 * sl} cy={705} r={40} fill={INK} /><T x={1460} y={790} s={44} fill={GREY}>شوي</T><T x={460} y={790} s={44} fill={GREY}>كل يوم</T></g>
      </Svg></AbsoluteFill>}
      {p > 0 && <AbsoluteFill style={{transform: `translateX(${(p - 1) * 1920}px)`}}><Svg>
        {[['طلبات الشغل', 0], ['العروض', 1], ['الراتب', 2]].map(([t, i]) => { const k = i as number, x = 1400 - k * 440, a = go(f, back + 10 + k * 4, 12), d = go(f, r[k], 16); return <g key={k} opacity={a}><Pen d={`M ${x - 150},740 L ${x + 150},740`} e={a} w={6} /><rect x={x + 14} y={740 - 380 * a} width={96} height={380 * a} rx={10} fill="#8FA0BF" /><rect x={x - 110} y={740 - lerp(380, 380 - 150 - k * 18, d) * a} width={96} height={lerp(380, 380 - 150 - k * 18, d) * a} rx={10} fill={C.orange} /><T x={x} y={812} s={54}>{t}</T><g opacity={d} transform={`translate(${x - 62} ${430 + 14 * Math.sin(f / 8)})`}><path d="M 0,-44 L 0,22 M -26,-4 L 0,26 L 26,-4" fill="none" stroke={DEEP} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -40)" /></g></g>; })}
      </Svg><div style={{opacity: 1}}><Tag x={1240} y={215} at={back + 14} t="بعد سنتين" s={64} bg={INK} c={PAGE} /><Tag x={760} y={215} at={more} t="اللي تخيّلوا أكتر" s={64} /></div></AbsoluteFill>}
      <Sfx at={ask} src="pop" /><Sfx at={back} src="whoosh_soft" />{r.map((t, i) => <Sfx key={i} at={t} src="pop_low" v={0.6} />)}
    </AbsoluteFill>
  );
};
/** c2-14, c2-15: the battery goes down while the head thinks it arrived */
export const Ep9Battery: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), img = cue('يتخيلوا') - 4, dn = cue('طاقتهم') - 4, rest = cue('ارتاح') - 4, done = cue('خلص') - 4;
  const v = lerp(1, 0.18, go(f, dn, 34)), z = go(f, img, 14, outBack), low = go(f, dn + 14, 14), sleep = go(f, rest, 12);
  return (
    <AbsoluteFill><Paper />
      <Svg>
        <Head x={620} y={560 + sleep * 18} s={1.25}>
          <circle cx={-10} cy={-60} r={108} fill={C.orange} opacity={0.18 + 0.75 * z * (1 - 0.4 * low)} />
          <g transform={`translate(-10 -56) scale(${z})`}>{sleep < 0.5 ? <path d="M -54,40 L -10,-34 L 14,4 L 28,-14 L 58,40 Z M 4,-34 L 4,-74 L 40,-60 L 4,-46" fill={INK} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : <g fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round"><path d="M -58,-6 Q -34,18 -10,-6 M 12,-6 Q 36,18 60,-6 M -22,44 Q 0,60 24,44" /></g>}</g>
        </Head>
        <g transform="translate(1130 330)"><rect x={0} y={0} width={500} height={260} rx={38} fill={CARD} stroke={INK} strokeWidth={14} /><rect x={-42} y={80} width={34} height={100} rx={12} fill={INK} /><rect x={26 + 448 * (1 - v)} y={26} width={448 * v} height={208} rx={20} fill={low > 0.6 ? DEEP : C.orange} /><T x={250} y={345} s={66}>الطاقة</T></g>
      </Svg>
      {f >= done - 2 && <Say text="خلص، وصلنا" x={700} y={190} w={900} size={104} from={done} hi="وصلنا" />}
      <Sfx at={img} src="pop" /><Sfx at={dn} src="tape" v={0.35} /><Sfx at={done} src="pop_low" v={0.6} />
    </AbsoluteFill>
  );
};
/** c2-16: a project with a name and a colour, and an empty page */
export const Ep9Project: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), tell = cue('تحكي') - 4, nm = cue('اسمه') - 4, col = cue('ولونه') - 4, did = cue('عملت') - 4, pg = cue('والصفحه') - 6, s = go(f, pg, 18), cols = ['#C75A00', '#1C48B8', C.orange, INK];
  return (
    <AbsoluteFill><Paper />
      <div dir="rtl" style={{position: 'absolute', left: lerp(960, 1430, s), top: 470, width: 860, height: 560, transform: `translate(-50%,-50%) rotate(-2deg) scale(${lerp(1, 0.68, s) * go(f, 4, 14, outBack)})`, background: f > col ? C.orange : INK, borderRadius: 36, boxShadow: SH, fontFamily: F.ar, color: f > col ? INK : PAGE, padding: '40px 60px'}}>
        <div style={{fontSize: 50, fontWeight: 700, opacity: 0.8}}>مشروعي</div><div style={{fontSize: 136, whiteSpace: 'nowrap', fontWeight: 900, lineHeight: 1.4, opacity: go(f, nm, 5), transform: `scale(${lerp(1.5, 1, go(f, nm, 9))})`}}>اسم رهيب</div>
        <div style={{display: 'flex', gap: 26, marginTop: 34}}>{cols.map((c, i) => <span key={c} style={{width: 88, height: 88, borderRadius: 60, background: c, border: `8px solid ${i === 2 && f > col ? INK : PAGE}`, transform: `scale(${go(f, col - 14 + i * 3, 10, outBack)})`}} />)}</div></div>
      {['مبروووك', 'فكرة رهيبة', 'متى الافتتاح؟'].map((t, i) => <div key={t} style={{opacity: 1 - s}}><Tag x={[340, 1600, 330][i]} y={[270, 250, 660][i]} at={tell + 8 + i * 9} t={t} s={54} bg={CARD} /></div>)}
      <div style={{opacity: 1 - s}}><Tag x={1590} y={690} at={did} t="حاس إنك عملت إشي" s={52} /></div>
      {s > 0 && <div style={{position: 'absolute', left: 560, top: 480, width: 720, height: 800, transform: `translate(-50%,-50%) translateY(${(1 - s) * 900}px) rotate(1.5deg)`, background: `repeating-linear-gradient(${CARD} 0 66px, #C9D5E6 66px 70px)`, borderRadius: 14, boxShadow: SH}}><div style={{position: 'absolute', right: 60, top: 82, width: 7, height: 58, background: INK, opacity: Math.floor(f / 14) % 2}} /></div>}
      <Sfx at={nm} src="paper_slap" v={0.5} /><Sfx at={col} src="pop" /><Sfx at={pg} src="whoosh_soft" />
    </AbsoluteFill>
  );
};
/** c2-17: dream, then the annoying question */
export const Ep9Obstacle: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('احلم') - 4, b = cue('وبعدها') - 4, q = cue('شو') - 4, wall = go(f, q, 14, outBack), up = go(f, q - 6, 16);
  return (
    <AbsoluteFill><Paper />
      {f < a && <Say text="ما حكت: لا تحلموا" y={460} size={150} from={5} hi="ما حكت" />}
      {f >= a && <Svg>
        <g opacity={1}><Person x={1560} y={780} s={2.1} fill={INK} /><Pen d="M 1430,790 L 330,790" e={go(f, a, 20)} w={9} />
          <g transform={`translate(300 770) scale(${go(f, a + 12, 12, outBack)})`}><rect x={-6} y={-240} width={12} height={240} fill={INK} /><path d="M 6,-240 L 190,-240 L 150,-190 L 190,-140 L 6,-140 Z" fill={C.orange} /></g>
          <g transform={`translate(910 790) scale(1 ${wall})`}>{Array.from({length: 15}, (_, i) => <rect key={i} x={-100 + (i % 3) * 68 - (Math.floor(i / 3) % 2) * 20} y={-62 - Math.floor(i / 3) * 62} width={62} height={56} rx={6} fill={DEEP} />)}</g></g>
      </Svg>}
      {f >= a && f < q && <div style={{opacity: 1 - up}}><Say text="احلم… وبعدها اسأل" y={230} size={110} from={a} hi="اسأل" /></div>}
      {f >= q - 2 && <Say text="شو الإشي اللي فيّي أنا ورح يوقّفني؟" y={215} size={98} from={q} hi="فيّي أنا" />}
      <Sfx at={a} src="pop" /><Sfx at={b} src="pop_low" v={0.4} /><Sfx at={q} src="paper_slap" v={0.8} />
    </AbsoluteFill>
  );
};
/** c3-3, c3-4, c3-5: you in ten years turns into a stranger, and you throw your work at him */
export const Ep9Stranger: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), scan = cue('صوروا') - 4, ten = cue('عشر') - 6, odd = cue('غريب') - 8, thr = cue('رميته') - 4, no = cue('زلمه') - 4;
  const e = go(f, ten, 16, outBack), g = go(f, odd, 16), t = go(f, thr, 20, lin), x = lerp(1250, 700, t), y = 470 - Math.sin(t * Math.PI) * 260, sx = 1400 + 230 * Math.sin((f - scan) / 9), hot = 0.5 + 0.35 * Math.sin(f / 7);
  return (
    <AbsoluteFill><Paper />
      <Svg>
        <Head x={1400} y={495} s={1.2} flip><circle cx={0} cy={-60} r={100} fill={C.orange} opacity={hot * go(f, scan, 12)} /></Head><T x={1400} y={852} s={62}>إنت اليوم</T>
        {f > scan && f < odd && <rect x={sx} y={200} width={10} height={620} fill={C.orange} opacity={0.85} />}
        <g transform={`translate(${(1 - e) * -700} 0)`}><Head x={520} y={495} s={1.2} fill={g > 0.5 ? GREY : INK} dash={g * 0.0}><circle cx={0} cy={-60} r={100} fill={g > 0.5 ? '#8FA0BF' : C.orange} opacity={0.75 * (1 - 0.2 * g)} />{g > 0 && <T x={0} y={0} s={190 * go(f, odd, 11, outBack) + 0.01} fill={CARD}>؟</T>}</Head><T x={520} y={852} s={62} fill={g > 0.5 ? GREY : INK}>{g > 0.5 ? 'إنسان غريب' : 'إنت بعد 10 سنين'}</T></g>
        {f > thr - 14 && <g transform={`translate(${x} ${y}) rotate(${-t * 340}) scale(${go(f, thr - 14, 10, outBack)})`}><rect x={-88} y={-70} width={176} height={140} rx={14} fill={C.orange} stroke={DEEP} strokeWidth={9} /><T x={0} y={18} s={58}>شغلك</T></g>}
      </Svg>
      {f >= no - 2 && <Tag x={960} y={215} at={no} t="زلمة ما بتعرفه" s={92} />}
      <Sfx at={scan} src="scan" v={0.4} /><Sfx at={ten} src="whoosh_soft" /><Sfx at={odd} src="pop_low" v={0.7} /><Sfx at={thr} src="whoosh_soft" v={0.6} /><Sfx at={thr + 18} src="paper_slap" v={0.8} />
    </AbsoluteFill>
  );
};
/** c3-6: tomorrow's you is a superhero */
export const Ep9Tomorrow: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), h = cue('بطل') - 5, it: [string, number][] = [['بيصحى الفجر', cue('بيصحي') - 3], ['نفسيته منيحة', cue('ونفسيته') - 3], ['ما عنده تلفون', cue('تلفون') - 6]], w = Math.sin(f / 6) * 18;
  return (
    <AbsoluteFill><Paper />
      <Svg><Person x={500} y={840} s={5} fill={INK} /><path d={`M 415,500 C 330,620 ${250 + w},760 ${210 + w * 1.6},850 L ${340 + w},815 L ${430},860 L 585,500 Z`} fill={C.orange} stroke={DEEP} strokeWidth={8} strokeLinejoin="round" opacity={go(f, h, 8)} /><Person x={500} y={840} s={5} fill={INK} /><g opacity={go(f, h, 8)}><circle cx={500} cy={620} r={66} fill={C.orange} /><T x={500} y={642} s={62}>بكرا</T></g></Svg>
      <Say text="إنت… بتاع بكرا" x={1260} y={215} w={1100} size={108} hi="بكرا" />
      {it.map(([t, a], i) => <div key={t} dir="rtl" style={{position: 'absolute', right: 270, top: 370 + i * 150, display: 'flex', gap: 34, alignItems: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 84, lineHeight: 1.4, color: INK, opacity: go(f, a, 6), transform: `translateX(${(1 - go(f, a, 12)) * 80}px)`}}><svg width={80} height={80} viewBox="0 0 80 80"><circle cx={40} cy={40} r={38} fill={C.orange} /><path d="M 20,42 L 35,56 L 61,25" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg>{t}</div>)}
      <Sfx at={h} src="whoosh_soft" />{it.map(([, a], i) => <Sfx key={i} at={a} src="pop" v={0.5} />)}
    </AbsoluteFill>
  );
};
/** c6-6, c6-7: half an hour a day, and the stories pile up */
export const Ep9HalfHour: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('نص') - 6, b = cue('كتب') - 4, n = cue('سبعين') - 6, e = go(f, a, 30), ang = Math.PI * e, k = interpolate(f, [b, n + 24], [0, 70], {...cl, easing: out});
  return (
    <AbsoluteFill><Paper />
      <Svg><g transform="translate(1420 500)"><circle r={270} fill={CARD} stroke={INK} strokeWidth={18} /><path d={`M 0,0 L 0,-230 A 230 230 0 0 1 ${230 * Math.sin(ang)},${-230 * Math.cos(ang)} Z`} fill={C.orange} />{Array.from({length: 12}, (_, i) => <rect key={i} x={-6} y={-248} width={12} height={i % 3 ? 22 : 42} rx={5} fill={INK} transform={`rotate(${i * 30})`} />)}<path d={`M 0,0 L ${215 * Math.sin(ang)},${-215 * Math.cos(ang)}`} stroke={INK} strokeWidth={16} strokeLinecap="round" /><circle r={22} fill={INK} /></g>
        {Array.from({length: 70}, (_, i) => i < k && <g key={i} transform={`translate(${230 + (i % 10) * 82} ${330 + Math.floor(i / 10) * 72 - (1 - Math.min(1, k - i)) * 60}) rotate(${(r01(i) - 0.5) * 9})`}><rect x={-32} y={-29} width={64} height={58} rx={5} fill={CARD} stroke={INK} strokeWidth={4} />{[0, 1, 2].map((j) => <rect key={j} x={-21 + (j === 2 ? 16 : 0)} y={-16 + j * 13} width={j === 2 ? 26 : 42} height={5} rx={2} fill={j ? '#9AA5BD' : C.orange} />)}</g>)}
        <T x={600} y={230} s={90} o={go(f, n, 8)}>أكتر من 70 قصة</T></Svg>
      <Tag x={1420} y={850} at={a + 14} t="نص ساعة باليوم" s={62} />
      <Sfx at={a} src="click" v={0.6} /><Sfx at={b} src="tape" v={0.3} /><Sfx at={n} src="pop" />
    </AbsoluteFill>
  );
};
/** a real photo taped in the notebook, with the name under it */
export const Photo: React.FC<{src: string; x: number; y: number; at: number; name: string; w?: number; h?: number; pos?: string; r?: number; out?: number}> = ({src, x, y, at, name, w = 430, h = w * 1.02, pos = '50% 22%', r = 2, out: o = 1e6}) => { const f = useCurrentFrame(), e = go(f, at, 12, outBack), q = go(f, o, 10); return e <= 0 || q >= 1 ? null : <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%,-50%) translateY(${(1 - Math.min(1, e)) * -80 - q * 60}px) rotate(${r + (1 - e) * 8}deg)`, opacity: Math.min(1, e * 3) * (1 - q), background: CARD, padding: '18px 18px 0', boxSizing: 'border-box', boxShadow: '10px 14px 14px rgba(40,24,6,.34)'}}><Img src={staticFile(src)} style={{width: '100%', height: h, objectFit: 'cover', objectPosition: pos, display: 'block', filter: 'contrast(1.05) saturate(.9)'}} /><div dir="rtl" style={{textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: Math.min(56, w * 0.115), lineHeight: 1.75, color: INK}}>{name}</div><div style={{position: 'absolute', left: '50%', top: -20, width: 150, height: 42, marginLeft: -75, background: 'rgba(233,206,140,.86)', transform: 'rotate(-3deg)'}} /></div>; };
/** a company logo popping in on a white card */
export const Logo: React.FC<{src: string; x: number; y: number; at: number; s?: number; r?: number}> = ({src, x, y, at, s = 190, r = -4}) => { const e = go(useCurrentFrame(), at, 11, outBack); return e <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, width: s, height: s, transform: `translate(-50%,-50%) scale(${e}) rotate(${r}deg)`, background: '#fff', borderRadius: s * 0.2, boxShadow: SH, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile(src)} style={{width: '74%', height: '74%', objectFit: 'contain'}} /></div>; };

// ---------- c6: the late starters, on one age line ----------
const AX = (age: number) => 1500 - (age - 10) * 22;   // right to left
const AgeLine: React.FC<{dots: [number, string, number][]; now: number}> = ({dots, now}) => { const f = useCurrentFrame(); return <g>
  <path d="M 1560,235 L 200,235" stroke={INK} strokeWidth={8} strokeLinecap="round" />{[20, 30, 40, 50, 60].map((a) => <rect key={a} x={AX(a) - 3} y={222} width={6} height={26} fill={INK} />)}
  <circle cx={AX(now)} cy={235} r={30 + 5 * Math.sin(f / 6)} fill="none" stroke={DEEP} strokeWidth={6} />
  {dots.map(([a, n, t]) => { const e = go(f, t, 11, outBack); return <g key={n} opacity={e > 0 ? 1 : 0}><circle cx={AX(a)} cy={235} r={22 * e} fill={C.orange} stroke={DEEP} strokeWidth={6} /><T x={AX(a)} y={180} s={66} en o={e}>{a}</T><T x={AX(a)} y={312} s={42} fill={GREY} o={e}>{n}</T></g>; })}</g>; };
const Dish: React.FC<{x: number; y: number}> = ({x, y}) => <g transform={`translate(${x} ${y})`}><ellipse rx={150} ry={26} fill={CARD} stroke={INK} strokeWidth={8} /><ellipse cy={-4} rx={86} ry={12} fill="none" stroke="#9AA5BD" strokeWidth={5} /></g>;
const Chip: React.FC<{x: number; y: number; s: number; label?: string}> = ({x, y, s, label}) => <g transform={`translate(${x} ${y}) scale(${s})`}>{Array.from({length: 6}, (_, i) => [0, 90, 180, 270].map((r) => <rect key={`${i}${r}`} x={-125 + i * 46} y={-196} width={20} height={48} rx={5} fill="#D9B45A" transform={`rotate(${r})`} />))}<rect x={-160} y={-160} width={320} height={320} rx={28} fill={INK} /><rect x={-104} y={-104} width={208} height={208} rx={16} fill={C.orange} />{label && <T x={0} y={24} s={70}>{label}</T>}</g>;
export const Ep9Huang: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('خمسطعش') - 4, wash = cue('يجلي') - 4, b = cue('بعد') - 6, a2 = cue('خمسطعش', 1) - 4, fr = cue('صحابه') - 6, plan = cue('لشركه') - 6, nv = cue('إنفيديا') - 5, who = cue('هاد') - 6, chip = cue('جزء') - 6, p = go(f, b, 16), q = go(f, who, 14), cx = 890;
  return (
    <AbsoluteFill><Paper /><Svg>
      <AgeLine dots={[[15, 'غسيل صحون', a], [30, 'خطة شركة', a2]]} now={f < b ? 15 : 30} />
      {p < 1 && <g transform={`translate(${p * 1900} 0)`}>
        {Array.from({length: 9}, (_, i) => { const e = go(f, wash + i * 6, 10); return e > 0 && <Dish key={i} x={1220} y={800 - i * 36 - (1 - e) * 460} />; })}
        <Person x={640} y={850} s={4} fill={INK} /><g opacity={go(f, wash, 8)}>{Array.from({length: 12}, (_, i) => { const t = (f * 1.3 + r01(i) * 260) % 260; return <circle key={i} cx={860 + r01(i + 4) * 190 + Math.sin(f / 12 + i) * 10} cy={800 - t} r={9 + r01(i + 8) * 17} fill="none" stroke="#7FA4D6" strokeWidth={5} opacity={1 - t / 260} />; })}</g></g>}
      {p > 0 && q < 1 && <g transform={`translate(${(p - 1) * 1900} 0)`} opacity={1 - q}>
        {[960, 560, 1360].map((x, i) => <Person key={x} x={x} y={740} s={3.1 * (i ? go(f, fr + i * 4, 12, outBack) : 1) + 0.001} fill={i ? '#7A8CB5' : INK} />)}
        <rect x={330} y={690} width={1260} height={44} rx={16} fill={DEEP} /><rect x={900} y={734} width={120} height={150} fill={INK} />
        <g transform={`translate(960 ${640 - 10}) rotate(-3) scale(${go(f, plan, 12, outBack)})`}><rect x={-190} y={-110} width={380} height={210} rx={10} fill={CARD} stroke={INK} strokeWidth={6} /><T x={0} y={-30} s={46} fill={GREY}>خطة شركة</T><T x={0} y={62} s={84 * go(f, nv, 10, outBack) + 0.01} en fill={DEEP}>NVIDIA</T></g></g>}
      {q > 0 && <g opacity={q}>{Array.from({length: 6}, (_, i) => { const e = go(f, chip + i * 3, 16); return <path key={i} d={`M ${cx - 160},575 C ${cx - 330},${575} ${cx - 420},${430 + i * 76} ${lerp(cx - 160, 470, e)},${430 + i * 76}`} fill="none" stroke={i % 2 ? C.orange : INK} strokeWidth={9} strokeDasharray="22 16" strokeDashoffset={f * 2.2} opacity={e} />; })}<Chip x={cx} y={575} s={0.8 * go(f, who, 14, outBack)} /></g>}
    </Svg>
      {q > 0 && <><Photo src="photos/ep9/nvidia_hq.jpg" x={1420} y={590} w={640} h={390} pos="60% 60%" at={who + 14} name="جنسن هوانغ · إنفيديا" r={1.6} /><Tag x={330} y={620} at={chip + 14} t="الذكاء الاصطناعي" s={58} bg={INK} c={PAGE} /></>}
      {p < 0.05 && <Logo src="logos/dennys.png" x={1560} y={470} at={cue('دينيز') - 5} s={230} r={4} />}{p > 0.9 && f < who && <Logo src="logos/nvidia.svg" x={790} y={530} at={nv + 6} s={150} />}
      <Sfx at={a} src="pop" />{[0, 2, 4, 6, 8].map((i) => <Sfx key={i} at={wash + i * 6 + 8} src="click" v={0.45} />)}<Sfx at={b} src="whoosh_soft" /><Sfx at={plan} src="paper_slap" v={0.5} /><Sfx at={nv} src="pop_hi" v={0.5} /><Sfx at={who} src="whoosh_soft" />
    </AbsoluteFill>
  );
};
export const Ep9Chang: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), who = cue('بيصنعله') - 5, co = cue('تي') - 5, a = cue('وعمره') + 6, old = cue('بعد') - 8, role = cue('المنصب') - 5, skip = cue('عدوا') - 4, p = go(f, old, 14), j = go(f, skip, 20, lin), wx = 560;
  return (
    <AbsoluteFill><Paper /><Svg>
      <AgeLine dots={[[15, 'هوانغ', -30], [30, '', -30], [55, 'موريس تشانغ', a]]} now={f < a ? 30 : 55} />
      {p < 1 && <g opacity={1 - p}><g transform={`translate(${wx} 620) scale(${go(f, who, 16, outBack)}) rotate(${f * 0.25})`}><circle r={270} fill="#A9B8D6" stroke={INK} strokeWidth={12} />{Array.from({length: 49}, (_, i) => { const x = (i % 7 - 3) * 72, y = (Math.floor(i / 7) - 3) * 72; return Math.hypot(x, y) < 225 && <rect key={i} x={x - 30} y={y - 30} width={60} height={60} rx={7} fill={(i * 7 + Math.floor(f / 6)) % 11 === 0 ? C.orange : INK} />; })}</g></g>}
      {p > 0 && <g opacity={p}>{[0, 1, 2, 3].map((i) => <rect key={i} x={1180 - i * 260} y={860 - (i + 1) * 95} width={260} height={(i + 1) * 95} fill={i === 3 ? C.orange : '#8FA0BF'} stroke={INK} strokeWidth={6} />)}
        <Person x={790} y={575} s={2} fill={INK} /><Person x={lerp(1310, 530, j)} y={lerp(765, 480, j) - Math.sin(j * Math.PI) * 170} s={1.9} fill="#7A8CB5" /></g>}
    </Svg>
      {p < 1 && <div style={{opacity: 1 - p}}><Logo src="logos/tsmc.png" x={wx} y={620} at={co} s={300} /><Photo src="photos/ep9/tsmc.jpg" x={1290} y={592} w={740} h={410} at={cue('ومؤسسها') - 5} name="موريس تشانغ · TSMC" r={-1.6} /></div>}
      {p > 0 && <><Tag x={530} y={690} at={role} t="المنصب" s={62} bg={CARD} /><Tag x={1450} y={520} at={skip + 10} t="عدّوا عنه" s={92} /></>}
      <Sfx at={who} src="whoosh_soft" /><Sfx at={co} src="pop" /><Sfx at={a} src="pop" /><Sfx at={skip} src="whoosh_soft" v={0.6} /><Sfx at={skip + 18} src="pop_low" v={0.6} />
    </AbsoluteFill>
  );
};
export const Ep9Sanders: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('الخمسه') - 4, sell = cue('يبيع') - 5, chq = cue('ضمان') - 8, amt = cue('ميه') - 4, car = cue('حط') - 8, go2 = cue('يلف') - 6, n = cue('ستميه') - 14, p = go(f, car, 16), road = Math.max(0, f - go2) * 17, k = go(f, n, 34);
  return (
    <AbsoluteFill><Paper /><Svg>
      <AgeLine dots={[[15, 'هوانغ', -30], [30, '', -30], [55, 'تشانغ', -30], [65, 'صاحب كنتاكي', a]]} now={f < a ? 55 : 65} />
      {p < 1 && <g transform={`translate(${p * 1900} 0)`}>
        <g transform="translate(1330 850)"><rect x={-260} y={-330} width={520} height={330} fill={CARD} stroke={INK} strokeWidth={9} /><path d="M -300,-330 L 300,-330 L 256,-440 L -256,-440 Z" fill={C.orange} stroke={DEEP} strokeWidth={8} /><T x={0} y={-362} s={62}>مطعم</T><rect x={-200} y={-210} width={150} height={210} fill={INK} /><rect x={30} y={-230} width={180} height={130} fill="#A9B8D6" stroke={INK} strokeWidth={7} /><g transform={`translate(0 -170) rotate(-10) scale(${lerp(1.8, 1, go(f, sell, 8))})`} opacity={go(f, sell, 4)}><rect x={-230} y={-76} width={460} height={140} rx={16} fill={PAGE} stroke={DEEP} strokeWidth={12} /><T x={0} y={26} s={92} fill={DEEP}>للبيع</T></g></g>
        <g transform={`translate(520 640) rotate(-3) scale(${go(f, chq, 13, outBack)})`}><rect x={-330} y={-190} width={660} height={360} rx={18} fill={CARD} stroke={INK} strokeWidth={7} /><T x={290} y={-110} s={50} anchor="start" fill={GREY}>راتب ضمان</T><T x={0} y={50} s={170 * go(f, amt, 9, outBack) + 0.01} en fill={DEEP}>$105</T><T x={0} y={130} s={48} fill={GREY}>بالشهر</T></g></g>}
      {p > 0 && <g transform={`translate(${(p - 1) * 1900} 0)`}>
        <rect x={0} y={858} width={1920} height={9} fill={INK} />
        {Array.from({length: 40}, (_, i) => { const x = 200 - i * 330 + road; return x > -300 && x < 2200 && <g key={i} transform={`translate(${x} 858)`} opacity={0.9}><rect x={-110} y={-190} width={220} height={190} fill={CARD} stroke={INK} strokeWidth={6} /><path d="M -128,-190 L 128,-190 L 108,-240 L -108,-240 Z" fill={x > 1010 ? C.orange : '#A9B8D6'} stroke={INK} strokeWidth={5} /><rect x={-30} y={-96} width={60} height={96} fill={INK} /></g>; })}
        <g transform={`translate(1010 ${858 + Math.sin(f * 1.1) * 3})`}><path d="M -250,-50 L -235,-125 L -130,-135 L -70,-215 L 110,-215 L 165,-130 L 250,-120 L 262,-50 Z" fill={INK} stroke={INK} strokeWidth={14} strokeLinejoin="round" /><path d="M -108,-138 L -58,-196 L 12,-196 L 12,-138 Z M 30,-138 L 30,-196 L 98,-196 L 136,-138 Z" fill="#A9B8D6" />{[-150, 155].map((x) => <g key={x} transform={`translate(${x} -42) rotate(${-f * 14})`}><circle r={46} fill="#0B1530" stroke={PAGE} strokeWidth={7} /><path d="M -30,0 L 30,0 M 0,-30 L 0,30" stroke={PAGE} strokeWidth={6} /></g>)}<g transform="translate(20 -238)"><rect x={-70} y={-70} width={140} height={78} rx={16} fill="#8C95A8" stroke={INK} strokeWidth={7} /><rect x={-82} y={-86} width={164} height={22} rx={10} fill={INK} /><rect x={-12} y={-112} width={24} height={26} rx={8} fill={DEEP} /><path d={`M 0,-122 q ${14 * Math.sin(f / 5)},-26 0,-52`} fill="none" stroke="#8C95A8" strokeWidth={8} strokeLinecap="round" opacity={0.6} /></g></g>
        <g opacity={go(f, n, 6)}><T x={640} y={520} s={190} en fill={DEEP}>{`${fmt(600 * k)}${k > 0.98 ? '+' : ''}`}</T></g><T x={270} y={510} s={92} o={go(f, n + 8, 8)}>فرع</T></g>}
    </Svg>
      {p < 1 && <Photo src="photos/ep9/sanders_cafe.jpg" x={530} y={620} w={400} h={440} pos="50% 74%" at={6} out={chq - 6} name="مطعم ساندرز" r={-3} />}{p > 0.9 && <Logo src="logos/kfc.svg" x={1560} y={470} at={n + 16} s={230} r={5} />}
      <Sfx at={a} src="pop" /><Sfx at={sell} src="paper_slap" v={0.7} /><Sfx at={amt} src="pop_low" v={0.6} /><Sfx at={car} src="whoosh_soft" /><Sfx at={n} src="tape" v={0.35} /><Sfx at={n + 32} src="pop_hi" v={0.6} />
    </AbsoluteFill>
  );
};
export const Ep9Average: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('اعمار') - 4, avg = cue('خمسه') - 8, e = go(f, avg, 24);
  const H = (x: number) => 395 * Math.exp(-(((x - 45) / 12) ** 2));
  return (
    <AbsoluteFill><Paper /><Svg>
      {Array.from({length: 51}, (_, i) => { const age = 18 + i, x = 1660 - i * 28, h = H(age) * go(f, a + i * 0.6, 16), on = age === 45; return <rect key={i} x={x - 10} y={780 - h} width={20} height={h} rx={6} fill={on && e > 0.6 ? C.orange : '#8FA0BF'} opacity={0.75 + 0.25 * r01(i)} />; })}
      <Pen d="M 1700,784 L 230,784" e={go(f, 4, 18)} w={7} />{[20, 30, 40, 50, 60].map((n) => <T key={n} x={1660 - (n - 18) * 28} y={844} s={44} en fill={GREY}>{n}</T>)}<T x={960} y={900} s={36} fill={GREY}>رسم توضيحي</T>
      <T x={1660 - 27 * 28} y={345} s={150 * e + 0.01} en fill={DEEP}>{Math.round(20 + 25 * e)}</T>
    </Svg><Say text="عمر مؤسسي أسرع الشركات نموًا" x={960} y={160} size={72} from={4} />
      <Sfx at={a} src="tape" v={0.3} /><Sfx at={avg + 18} src="pop_hi" v={0.6} /></AbsoluteFill>
  );
};
/** c6-22: the full hadith on screen, still and respectful */
export const Ep9Hadith: React.FC = () => {
  const f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig(), e = go(f, 8, 26);
  return <AbsoluteFill><Paper margin={false} /><div dir="rtl" style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: 150, fontFamily: F.ar, color: INK, opacity: e, transform: `scale(${1 + 0.025 * (f / D)})`}}><div style={{fontSize: 50, fontWeight: 700, color: GREY}}>قال رسول الله ﷺ</div><div style={{fontSize: 118, fontWeight: 900, lineHeight: 1.6, textAlign: 'center', width: 1500}}>«أحبُّ الأعمالِ إلى اللهِ أدومُها وإن قلّ»</div><div style={{fontSize: 44, fontWeight: 700, color: DEEP, marginTop: 14}}>متفق عليه</div></div></AbsoluteFill>;
};
/** c6-23: little and always, against a lot and once */
export const Ep9Few: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('قليل') - 6, b = cue('كتير') - 5;
  return <AbsoluteFill><Paper margin={false} /><Svg><Pen d="M 960,190 L 960,850" e={go(f, 2, 14)} w={5} c="#9AA5BD" />
    {Array.from({length: 84}, (_, i) => { const e = go(f, a + i * 0.35, 8, outBack); return <circle key={i} cx={1720 - (i % 12) * 56} cy={350 + Math.floor(i / 12) * 62} r={19 * e} fill={C.orange} />; })}
    {Array.from({length: 84}, (_, i) => { const x = 818 - (i % 12) * 56, y = 350 + Math.floor(i / 12) * 62, on = i === 0; return <circle key={i} cx={x} cy={y} r={on ? 19 + 60 * go(f, b, 9, outBack) : 19} fill={on ? DEEP : 'none'} stroke={PALE} strokeWidth={on ? 0 : 4} opacity={go(f, b - 4, 8)} />; })}
    <T x={1412} y={250} s={92} o={go(f, a, 8)}>قليل ودايم</T><T x={510} y={250} s={76} fill={GREY} o={go(f, b, 8)}>كتير، ومرة بالسنة</T></Svg><Sfx at={a} src="tape" v={0.3} /><Sfx at={b} src="paper_slap" v={0.5} /></AbsoluteFill>;
};

// ---------- c7: the plan ----------
export const Ep9Plan: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('تحفيزي') - 5, still = cue('تحركوا') - 4, b = cue('ومجموعه') - 6, day = cue('يوم') - 4, hr = cue('ساعه') - 4, wh = cue('ووين') - 4, r = cue('واحد') - 8, m = cue('التحفيز') - 6, s = go(f, b, 16), t = go(f, r, 16), hop = f < still ? Math.abs(Math.sin(f / 4)) * 34 * go(f, a, 8) : 0;
  const col = (x: number, v: number, at: number, c: string) => { const e = go(f, at, 24); return <g><rect x={x - 130} y={800 - 500 * v * e} width={260} height={500 * v * e} rx={16} fill={c} /><T x={x} y={800 - 500 * v * e - 34} s={150} en fill={c === C.orange ? DEEP : '#5B6680'} o={go(f, at, 5)}>{`${Math.round(100 * v * e)}%`}</T></g>; };
  return (
    <AbsoluteFill><Paper margin={false} />
      {t < 1 && <div style={{opacity: 1 - t}}><Svg>
        <g transform={`translate(${lerp(0, 470, s)} 0)`}>{[0, 1, 2, 3, 4].map((i) => <Person key={i} x={680 + i * 140 - (i - 2) * 30 * s} y={800 - hop * (i % 2 ? 0.7 : 1)} s={lerp(2, 1.6, s)} fill={INK} />)}</g>
        {s > 0 && <g transform={`translate(${(s - 1) * 1100} 0)`}>{[0, 1, 2, 3, 4].map((i) => <Person key={i} x={270 + i * 110} y={800} s={1.6} fill={C.orange} />)}</g>}
      </Svg>
        <Tag x={lerp(960, 1430, s)} y={lerp(390, 480, s)} at={a} t="قوم! إنت قدّها!" s={lerp(96, 66, s)} bg={INK} c={PAGE} />
        {f > still && s <= 0 && <Say text="وما تحرّكوا أكتر من غيرهم" y={190} w={1800} size={80} from={still} hi="ما تحرّكوا" />}
        {s > 0 && <div dir="rtl" style={{position: 'absolute', left: 490, top: 370, width: 760, transform: `translate(-50%,-50%) translateX(${(s - 1) * 1100}px) rotate(-1.5deg)`, background: CARD, borderRadius: 20, boxShadow: SH, padding: '26px 50px 34px', fontFamily: F.ar, fontWeight: 900, color: INK, fontSize: 64, lineHeight: 1.7}}><div style={{fontSize: 46, color: GREY}}>رح أتمرّن…</div>{([['أي يوم', 'الاثنين', day], ['أي ساعة', '5:00', hr], ['وين بالزبط', 'نادي الحارة', wh]] as [string, string, number][]).map(([k, v, at]) => <div key={k} style={{display: 'flex', justifyContent: 'space-between', opacity: go(f, at, 6)}}><span>{k}</span><span style={{color: DEEP}}>{v}</span></div>)}</div>}
      </div>}
      {t > 0 && <div style={{opacity: t}}><Svg><Pen d="M 1640,804 L 280,804" e={t} w={7} />{col(620, 0.91, r + 2, C.orange)}{col(1300, 0.35, m, '#8FA0BF')}<T x={620} y={872} s={56}>كتبوا متى ووين</T><T x={1300} y={872} s={56} o={go(f, m, 8)}>تحفيز بس</T></Svg><Tag x={1420} y={210} at={cue('كلامهم') - 6} t="تجربة وحدة، حسب كلامهم" s={50} bg={CARD} /></div>}
      <Sfx at={a} src="pop" /><Sfx at={still} src="pop_low" /><Sfx at={b} src="whoosh_soft" />{[day, hr, wh].map((x, i) => <Sfx key={i} at={x} src="click" v={0.6} />)}<Sfx at={r + 20} src="pop_hi" v={0.6} /><Sfx at={m + 18} src="pop_low" v={0.6} />
    </AbsoluteFill>
  );
};
export const Ep9Days: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('احتاجوا') - 4, n = cue('سته', 1) - 4, x21 = cue('واحد', 1) - 6, more = cue('احتاجت') - 4, miss = cue('ضاع') - 4, cont = cue('كمل') - 5;
  const k = interpolate(f, [a, n + 26], [0, 66], {...cl, easing: lin}), back = go(f, miss - 4, 10), again = interpolate(f, [cont, cont + 24], [30, 66], cl);
  return (
    <AbsoluteFill><Paper margin={false} /><Svg>
      {Array.from({length: 66}, (_, i) => { const x = 1720 - (i % 11) * 92, y = 330 + Math.floor(i / 11) * 92, hole = i === 29 && back > 0, on = i < k && !hole && !(back > 0 && f < cont + 26 && i > 29 && i >= again); return <g key={i} transform={`translate(${x} ${y})`}><rect x={-38} y={-38} width={76} height={76} rx={14} fill={hole ? 'none' : on ? C.orange : CARD} stroke={hole ? DEEP : INK} strokeWidth={hole ? 7 : 4} strokeDasharray={hole ? '12 9' : undefined} />{on && <path d="M -16,2 L -4,15 L 19,-13" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}</g>; })}
      <g opacity={go(f, a, 6)}><T x={430} y={560} s={320} en fill={DEEP}>{Math.max(1, Math.round(k))}</T><T x={430} y={670} s={80}>يوم بالمتوسط</T></g><T x={430} y={580} s={100} o={1 - go(f, a - 6, 6)}>كم يوم؟</T>
      <g opacity={go(f, x21, 6) * (1 - back)}><T x={430} y={250} s={110} en fill={GREY}>21</T><Pen d="M 330,250 L 530,180" e={go(f, x21 + 14, 8)} c={DEEP} w={14} /></g>
      <T x={430} y={770} s={52} fill={GREY} o={go(f, more, 8) * (1 - back)}>وفي ناس 254</T>
    </Svg>
      {back > 0 && <Tag x={430} y={215} at={miss} t="يوم ضاع؟" s={76} bg={CARD} />}{f > cont && <Tag x={430} y={790} at={cont + 14} t="ما خرب إشي" s={76} />}
      <Sfx at={a} src="tape" v={0.35} /><Sfx at={n + 24} src="pop_hi" v={0.5} /><Sfx at={x21 + 14} src="paper_slap" v={0.5} /><Sfx at={miss} src="pop_low" v={0.7} /><Sfx at={cont} src="tape" v={0.35} />
    </AbsoluteFill>
  );
};
/** c7-13, c7-14: the big wish is crossed out, three small facts replace it */
export const Ep9Sentence: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = cue('بدي') - 5, x = cue('السنه') + 8, it: [string, string, number][] = [['متى؟', 'بعد العشا', cue('بعد') - 4], ['وين؟', 'على هالطاولة', cue('علي') - 4], ['شو؟', 'صفحة وحدة', cue('صفحه') - 4]], big = cue('صفحه', 1) - 5, z = go(f, big, 14);
  return (
    <AbsoluteFill><Paper />
      <div style={{opacity: 1 - z}}><div dir="rtl" style={{position: 'absolute', left: 960, top: 215, transform: 'translate(-50%,-50%)', fontFamily: F.ar, fontWeight: 900, fontSize: 104, color: f > x ? '#9AA0AE' : INK, opacity: go(f, a, 6), whiteSpace: 'nowrap'}}>بدي أدرس السنة</div><Svg><Pen d="M 1340,225 C 1150,205 800,250 580,222" e={go(f, x, 9)} c={DEEP} w={14} /></Svg></div>
      {it.map(([q, t, at], i) => { const last = i === 2, e = go(f, at, 13, outBack); return <div key={q} dir="rtl" style={{position: 'absolute', left: lerp(960 + (1 - i) * 540, 960, last ? z : 0), top: 560, width: 490, height: 330, opacity: last ? (e > 0 ? 1 : 0) : 1 - z, transform: `translate(-50%,-50%) scale(${e * (last ? lerp(1, 1.55, z) : 1)}) rotate(${(i - 1) * 1.6}deg)`, background: last ? C.orange : CARD, borderRadius: 24, boxShadow: SH, textAlign: 'center', fontFamily: F.ar, color: INK}}><div style={{fontSize: 50, fontWeight: 700, marginTop: 36, color: last ? INK : GREY}}>{q}</div><div style={{fontSize: 72, whiteSpace: 'nowrap', fontWeight: 900, lineHeight: 1.8}}>{t}</div></div>; })}
      {f > cue('بيضحك') - 6 && <Say text="بيضحّك، صح؟" y={180} size={92} from={cue('بيضحك') - 5} hi="صح" />}
      <Sfx at={x} src="tape" v={0.4} />{it.map(([, , at], i) => <Sfx key={i} at={at} src="pop" v={0.6} />)}<Sfx at={big} src="whoosh_soft" />
    </AbsoluteFill>
  );
};

// ---------- c5: no tomorrow ----------
/** c5-1: every date you were waiting for is taken away */
export const Ep9NoDate: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), it: [string, number][] = [['2027', cue('الجديده') - 2], ['الأحد', cue('الاحد') - 4], ['أول الشهر', cue('الشهر') - 6], ['بكرا', cue('بكرا') - 4]];
  return <AbsoluteFill><Paper margin={false} />{it.map(([t, at], i) => { const g = Math.max(0, f - at - 8), e = go(f, 3 + i * 3, 12, outBack); return <div key={t} dir="rtl" style={{position: 'absolute', left: 1590 - i * 420, top: 480 + g * g * 1.1, width: 370, height: 420, transform: `translate(-50%,-50%) scale(${e}) rotate(${(i % 2 ? 2 : -2) + g * (i % 2 ? 1.6 : -1.6)}deg)`, background: i === 3 ? C.orange : CARD, borderRadius: 18, boxShadow: SH, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, color: INK, fontSize: t.length > 6 ? 78 : 112}}><div style={{height: 74, background: INK, borderRadius: '18px 18px 0 0'}} /><div style={{lineHeight: '310px'}}>{t}</div></div>; })}{it.map(([, at], i) => <Sfx key={i} at={at + 6} src="paper_rip" v={0.45} />)}</AbsoluteFill>;
};
/** c5-5: tear the page, get the same page */
export const Ep9Feb: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig(), t0 = cue('بعده') - 2, cuts = [t0, cue('وبعده') - 2]; for (let t = cuts[1] + 22; t < D - 6; t += Math.max(5, 13 - (cuts.length - 2) * 2)) cuts.push(t);
  return <AbsoluteFill><Paper /><div style={{position: 'absolute', left: 960, top: 480, width: 700, height: 680, transform: 'translate(-50%,-50%)'}}>{[-1e6, ...cuts].map((a, i) => { const nx = cuts[i] ?? 1e6, e = go(f, nx, 20, (x) => x * x); return f >= nx + 21 || (i > 0 && f < a - 1) ? null : <div key={i} dir="rtl" style={{position: 'absolute', inset: 0, zIndex: 40 - i, background: CARD, borderRadius: 20, boxShadow: SH, transformOrigin: '10% 0', transform: `translate(${-e * 700}px,${e * 760}px) rotate(${-e * 50}deg)`, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, color: INK}}><div style={{height: 104, background: INK, borderRadius: '20px 20px 0 0'}} /><div style={{fontFamily: F.en, fontSize: 330, lineHeight: '390px'}}>2</div><div style={{fontSize: 104, color: DEEP, lineHeight: 1}}>شباط</div></div>; })}</div>{cuts.slice(0, 7).map((t, i) => <Sfx key={i} at={t} src="paper_rip" v={0.4} />)}</AbsoluteFill>;
};
