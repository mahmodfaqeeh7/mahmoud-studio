// Episode 9 film scenes: every shot is a photo dropped into the same notebook (like Ellie's book). New photos land on top of the old ones, on the spoken word.
import React from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {lerp, outBack} from './morph';
import {useCue} from './Kinetic';
import {DEEP, go, INK, PAGE, PALE, Paper, r01, Say, Sfx, T} from './page';

export type Shot = {src: string; ms: number; ar?: number; at?: string; n?: number};
const Vid: React.FC<{s: Shot; from: number; len: number; full?: boolean}> = ({s, from, len, full}) => {
  const {fps} = useVideoConfig(), f = useCurrentFrame(), src = Math.max(4, Math.floor((s.ms / 1000) * fps) - 2), rate = Math.min(1, Math.max(0.55, src / Math.max(1, len))), n = Math.floor(src / rate) - 1;
  if (s.src.endsWith('.jpg')) return <Img src={staticFile(s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.2 * go(f, from + 12, len - 14, (t) => t * t * (3 - 2 * t))})`, transformOrigin: '76% 54%'}} />;
  const v = <OffthreadVideo src={staticFile(s.src)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: 'contrast(1.04) saturate(.94)'}} />;
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${1.02 + Math.max(0, f - from) * (full ? 0.0003 : 0.0004)})`}}><Sequence from={from} durationInFrames={n} layout="none">{v}</Sequence><Sequence from={from + n} layout="none"><Freeze frame={n - 1}>{v}</Freeze></Sequence></div>;
};
/** `full`: one shot fills the screen, no paper and no title, for the quiet moments */
export const Ep9Film: React.FC<{shots: Shot[]; title?: string; when?: string; hi?: string; credit?: string; full?: boolean; seed?: number}> = ({shots, title, when, credit, full, seed = 0}) => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig();
  const at = shots.map((s, i) => (i === 0 ? 0 : cue(s.at!, s.n ?? 0) - 5)), tw = title ? (when ? cue(when) - 4 : 14) : 0;
  const cr = credit && <div style={{position: 'absolute', left: 60, top: 46, fontFamily: F.en, fontWeight: 800, fontSize: 20, color: full ? '#d8dbe4' : '#6B6F7E'}}>{credit}</div>;
  if (full) return <AbsoluteFill style={{background: '#000'}}>{shots.map((s, i) => f >= at[i] && <AbsoluteFill key={i} style={{opacity: i ? go(f, at[i], 12) : 1}}><Vid s={s} from={at[i]} len={(at[i + 1] ?? D) - at[i]} full /></AbsoluteFill>)}<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(5,8,18,.7), transparent 24%), radial-gradient(ellipse at center, transparent 58%, rgba(5,8,18,.5))'}} />{cr}</AbsoluteFill>;
  return (
    <AbsoluteFill><Paper margin={false} />
      {shots.map((s, i) => { if (f < at[i] || (at[i + 2] !== undefined && f > at[i + 2] + 14)) return null;
        const ar = s.ar ?? 16 / 9, W = ar < 1 ? 560 : ar > 2 ? 1600 : 1400, H = Math.round(W / ar), e = i === 0 ? go(f, -4, 12) : go(f, at[i], 11), k = i + seed, rot = (k % 2 ? 1 : -1) * (0.7 + r01(k + 5) * 1.3), dx = (r01(k + 2) - 0.5) * 60, dy = (r01(k + 8) - 0.5) * 24, under = at[i + 1] !== undefined && f > at[i + 1] ? go(f, at[i + 1], 10) : 0;
        return <div key={i} style={{position: 'absolute', left: 960 + dx, top: 474 + dy, width: W + 36, height: H + 36, transform: `translate(-50%,-50%) translateY(${(1 - e) * -90}px) rotate(${rot + (1 - e) * (k % 2 ? 7 : -7)}deg) scale(${lerp(1.22, 1, e)})`, opacity: Math.min(1, e * 3), background: '#FFFDF6', boxShadow: `${lerp(34, 10, e)}px ${lerp(46, 14, e)}px ${lerp(40, 10, e)}px rgba(40,24,6,.34)`, filter: under ? `brightness(${1 - 0.25 * under})` : undefined}}>
          <div style={{position: 'absolute', inset: 18, overflow: 'hidden', background: '#000'}}><Vid s={s} from={at[i]} len={(at[i + 1] ?? D) - at[i]} /></div>
          {[[-6, 0, -38], [W - 118, -4, 36]].map(([x, y, r], j) => <div key={j} style={{position: 'absolute', left: x, top: y - 14, width: 150, height: 44, background: 'rgba(233,206,140,.82)', transform: `rotate(${r}deg)`, boxShadow: '0 3px 6px rgba(0,0,0,.18)'}} />)}
        </div>; })}
      {title && f >= tw && <div dir="rtl" style={{position: 'absolute', right: 130, top: 118, background: C.orange, color: INK, fontFamily: F.ar, fontWeight: 900, fontSize: title.length > 16 ? 72 : 96, lineHeight: 1.3, padding: '2px 36px 20px', borderRadius: 14, boxShadow: `0 10px 0 ${DEEP}`, transform: `rotate(1.5deg) scale(${go(f, tw, 11, outBack)})`, transformOrigin: '100% 0'}}>{title}</div>}
      {cr}
      {at.slice(1).map((t, i) => <Sfx key={i} at={t} src="paper_slap" v={0.35} />)}{title && <Sfx at={tw} src="pop" v={0.4} />}
    </AbsoluteFill>
  );
};

const CARD = '#FFFDF6', GREY = '#6B6F7E', SH = '12px 18px 0 rgba(11,21,48,.22)';
/** c2-4: the empty field, the episode's empty page */
export const Ep9Form: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), {durationInFrames: D} = useVideoConfig(), k = cue('احفظ') - 4;
  return <AbsoluteFill><Paper margin={false} /><div dir="rtl" style={{position: 'absolute', left: 960, top: 460, width: 1240, height: 560, transform: `translate(-50%,-50%) scale(${1 + 0.14 * go(f, k, D - k, (t) => t)})`, background: CARD, borderRadius: 30, boxShadow: SH, fontFamily: F.ar, color: INK, padding: '56px 74px'}}><div style={{fontSize: 92, fontWeight: 900, lineHeight: 1.3}}>شو عملت بحياتك؟</div><div style={{marginTop: 44, height: 230, borderRadius: 20, border: `8px solid ${f > k ? C.orange : '#9AA5BD'}`, position: 'relative'}}><div style={{position: 'absolute', right: 44, top: 40, width: 10, height: 92, background: INK, opacity: Math.floor(f / 13) % 2}} /></div></div><Sfx at={k} src="pop_low" v={0.5} /></AbsoluteFill>;
};
const Board: React.FC<{x: number; y: number; s?: number; r?: number; o?: number}> = ({x, y, s = 1, r = 0, o = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}><path d="M -230,-26 Q -200,0 -170,0 L 170,0 Q 200,0 230,-26" fill="none" stroke={C.orange} strokeWidth={24} strokeLinecap="round" />{[-120, 120].map((k) => <circle key={k} cx={k} cy={32} r={24} fill={INK} stroke={PAGE} strokeWidth={6} />)}</g>;
/** c2-7..9: the boy with the mohawk and the board; then his father dies, the hair goes, the tie comes, and the board moves into his head */
export const Ep9Boy: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), b = cue('سكيت') - 6, h = cue('مقصوص') - 4, dad = cue('وابوه') - 6, die = cue('مات') - 6, cut = cue('حلق') - 4, job = cue('شغل') - 4, dream = cue('والحلم') - 4, into = cue('لراسه') - 16;
  const roll = go(f, b, 16) * (1 - go(f, cut, 20)), g = go(f, die, 18), fall = Math.max(0, f - cut), sway = Math.sin(f / 9) * 5 * roll, m = go(f, into, 20), X = 1010;
  return (
    <AbsoluteFill><Paper margin={false} /><svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}>
      <path d="M 260,884 L 1660,884" stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.5} />
      <g transform={`translate(${470 - (1 - go(f, dad, 16)) * 700} 876) scale(5)`} opacity={1 - 0.0 * g}><g fill="#7A8CB5" opacity={1 - g}><circle cy={-93} r={17} /><path d="M -24,0 L -28,-44 C -30,-66 -16,-72 0,-72 C 16,-72 30,-66 28,-44 L 24,0 Z" /></g><g fill="none" stroke={PALE} strokeWidth={3} strokeDasharray="6 5" opacity={g}><circle cy={-93} r={16} /><path d="M -24,0 L -28,-44 C -30,-66 -16,-72 0,-72 C 16,-72 30,-66 28,-44 L 24,0 Z" /></g></g>
      <g transform={`translate(${X + sway * 9} ${876 - 58 * roll}) rotate(${sway})`}>
        <g transform="scale(4.4)" fill={INK}><circle cy={-93} r={17} /><path d="M -24,0 L -28,-44 C -30,-66 -16,-72 0,-72 C 16,-72 30,-66 28,-44 L 24,0 Z" /></g>
        <g transform={`translate(${fall * 5} ${-478 + fall * fall * 0.7}) rotate(${fall * 7}) scale(${go(f, h, 12, outBack)})`}>{[-52, -26, 0, 26, 52].map((x, i) => <path key={x} d={`M ${x - 17},${8 + Math.abs(x) * 0.28} L ${x * 1.35},${-84 + Math.abs(x) * 0.5} L ${x + 17},${8 + Math.abs(x) * 0.28} Z`} fill={i % 2 ? DEEP : C.orange} />)}</g>
        {f > job && <g transform={`translate(0 -300) scale(${go(f, job, 11, outBack)})`}><path d="M -16,0 L 16,0 L 11,26 L 30,150 L 0,186 L -30,150 L -11,26 Z" fill={PAGE} /></g>}
      </g>
      <Board x={lerp(X + sway * 9, 1760, go(f, cut, 24)) - (1 - go(f, b, 16)) * 1100} y={848} r={sway * 0.6} o={(1 - go(f, cut + 14, 12)) * (f > b ? 1 : 0)} />
      {f > dream && <g><path d={`M ${X + 70},400 Q ${X + 150},330 ${X + 210},330`} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" opacity={go(f, into, 10)} /><g transform={`translate(${lerp(1560, 1480, m)} ${lerp(800, 300, m)}) scale(${lerp(0.4, 1, m)})`} opacity={go(f, dream, 10)}><circle r={190} fill={CARD} stroke={INK} strokeWidth={9} opacity={m} /><Board x={0} y={10} s={0.62} r={-10 + 6 * Math.sin(f / 8)} /></g></g>}
    </svg>
      {f > dad && f < die && <Say text="«كمّل!»" x={560} y={250} w={700} size={92} from={cue('يشجعه') - 6} />}
      <Sfx at={b} src="whoosh_soft" /><Sfx at={h} src="pop" /><Sfx at={cut + 4} src="tape" v={0.4} /><Sfx at={job} src="paper_slap" v={0.5} /><Sfx at={into + 12} src="pop_low" v={0.5} />
    </AbsoluteFill>
  );
};
const Jar: React.FC<{x: number; lv: number; br: number; f: number; t: string; o: number}> = ({x, lv, br, f, t, o}) => { const e = go(f, br, 5), g = Math.max(0, f - br); return <g transform={`translate(${x} 640)`} opacity={o}>
  <g opacity={1 - e}><path d="M -110,-250 L 110,-250 L 110,-210 Q 170,-180 170,-110 L 170,150 Q 170,200 120,200 L -120,200 Q -170,200 -170,150 L -170,-110 Q -170,-180 -110,-210 Z" fill="rgba(255,255,255,.55)" stroke={INK} strokeWidth={10} strokeLinejoin="round" /></g>
  {Array.from({length: 24}, (_, i) => { const on = lv * 24 > i, vx = (r01(i + x) - 0.5) * 26; return on && <circle key={i} cx={-118 + (i % 6) * 47 + (Math.floor(i / 6) % 2) * 12 + vx * Math.min(g, 24)} cy={Math.min(226, 166 - Math.floor(i / 6) * 46 + g * g * 0.8)} r={22} fill={C.orange} stroke={DEEP} strokeWidth={5} />; })}
  {e > 0 && Array.from({length: 9}, (_, i) => <path key={i} d="M -26,-18 L 30,-30 L 10,32 Z" fill="rgba(200,216,240,.9)" stroke={INK} strokeWidth={5} transform={`translate(${(i - 4) * 14 * Math.min(g, 14) * 0.42} ${Math.min(196, -120 + i * 20 + g * g * 1.1)}) rotate(${i * 40 + Math.min(g, 20) * 9})`} />)}
  <T x={0} y={-310} s={62}>{t}</T></g>; };
/** c4-8: people whose jar keeps breaking */
export const Ep9Jars: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), a = [cue('بتصرف') - 6, cue('بتدور') - 6, cue('عبت') - 6], br = [cue('بتدور') - 14, cue('عبت') - 20, cue('انكسر') - 3], t = ['بيت كامل', 'شغل من سنين', 'من جديد'];
  return <AbsoluteFill><Paper margin={false} /><svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible'}}>{a.map((s, i) => <Jar key={i} x={1530 - i * 570} f={f} t={t[i]} lv={go(f, s, Math.max(16, br[i] - s - 8), (x) => x)} br={br[i]} o={go(f, s - 6, 8)} />)}</svg>{br.map((x, i) => <Sfx key={i} at={x} src="paper_slap" v={0.7} />)}</AbsoluteFill>;
};
/** c4-10, c4-11: the dream waits in a queue and every emergency goes first */
export const Ep9Queue: React.FC = () => {
  const cue = useCue(), f = useCurrentFrame(), s0 = 6, em = cue('الطوارئ') - 40, late = cue('وهيك') - 4, word = cue('بعدين') - 4, it = ['السيارة', 'المستشفى', 'السقف', 'الفواتير'], sp = 26, push = go(f, late, 12);
  return (
    <AbsoluteFill><Paper margin={false} />
      <div style={{opacity: 1 - 0.8 * push}}><div dir="rtl" style={{position: 'absolute', left: 960, top: 215, transform: `translate(-50%,-50%) scale(${go(f, s0, 12, outBack)})`, fontFamily: F.ar, fontWeight: 900, fontSize: 92, color: INK, whiteSpace: 'nowrap'}}>الدور على مين؟</div>
        {it.map((t, i) => { const e = go(f, em + i * (sp / 2), 13); return e > 0 && <div key={t} dir="rtl" style={{position: 'absolute', left: 1580 - i * 330, top: 560, width: 300, height: 210, transform: `translate(-50%,-50%) translateX(${(1 - e) * 1200}px) rotate(${(i % 2 ? 1 : -1) * 2}deg)`, background: INK, color: PAGE, borderRadius: 22, fontFamily: F.ar, fontWeight: 900, fontSize: 50, lineHeight: '198px', textAlign: 'center', boxShadow: SH}}>{t}</div>; })}
        <div dir="rtl" style={{position: 'absolute', left: lerp(1580, 260, go(f, em - 4, sp * 2.2)), top: 560, width: 300, height: 210, transform: `translate(-50%,-50%) scale(${go(f, s0 + 8, 12, outBack)})`, background: C.orange, color: INK, borderRadius: 22, fontFamily: F.ar, fontWeight: 900, fontSize: 84, lineHeight: '186px', textAlign: 'center', boxShadow: SH}}>الحلم</div></div>
      {f > word - 2 && <div dir="rtl" style={{position: 'absolute', left: 960, top: 500, transform: `translate(-50%,-50%) scale(${lerp(1.6, 1, go(f, word, 9))})`, opacity: go(f, word, 5), fontFamily: F.ar, fontWeight: 900, fontSize: 230, color: INK, background: PAGE, padding: '0 60px 40px', borderRadius: 30}}>بعدين</div>}
      {it.map((_, i) => <Sfx key={i} at={em + i * (sp / 2) + 8} src="click" v={0.5} />)}<Sfx at={word} src="pop_low" v={0.7} />
    </AbsoluteFill>
  );
};
