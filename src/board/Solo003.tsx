// Standalone Short 003 — «العالم بعد ما انكسر كل قفل» (imagined 2035).
// Look: Lemo-Opuscar grammar, translated to our Remotion kit —
//   act 1 "Radar Sweep Documentary": black world, things exist only once a scan line passes, cold echo blue, ONE warm accent;
//   act 2 "Risograph Print": warm paper, two inks (navy + orange) slightly mis-registered, things are printed / slapped down.
// The turn (line 7 «الناس رجعت للورق») is a scan wipe from the cold world into paper.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, random, staticFile, useCurrentFrame, Easing} from 'remotion';
import {C, F} from '../brand';
import {Subtitles} from '../components/Subtitles';
import type {Manifest} from '../lib/manifest';
import {soloTimeline} from './Solo001';
import manifestJson from '../../episodes/solo-003-paper-world/manifest.json';

export const SOLO003 = manifestJson as unknown as Manifest;
const FPS = 30;
const fr = (ms: number) => Math.round((ms / 1000) * FPS);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// palette (act 1 cold, act 2 paper)
const ECHO = '#B3DBFF', FRONT = '#FFFFFF', TXT2 = '#96A2B0', WARN = '#FF8C78';
const PAPER = '#F1E8D8', INK = '#1E2A5A', INK2 = C.orange;

/* ---------- shared bits ---------- */
const Snd: React.FC<{at: number; s: string; vol?: number}> = ({at, s, vol = 0.5}) => (
  <Sequence from={Math.max(0, at)} layout="none"><Audio src={staticFile(`sfx/${s}.mp3`)} volume={vol} /></Sequence>
);

/** act 1: an element exists only after the scan front passes over it (top → bottom), then it keeps a cold glow that settles */
const Scanned: React.FC<{at: number; x: number; y: number; w: number; h: number; dur?: number; children: React.ReactNode}> = ({at, x, y, w, h, dur = 16, children}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const p = interpolate(t, [0, dur], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const glow = interpolate(t, [dur * 0.6, dur + 30], [1, 0.25], cl);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 ${(1 - p) * 100}% 0)`, filter: `drop-shadow(0 0 ${10 * glow}px ${ECHO})`}}>{children}</div>
      {p < 1 && <div style={{position: 'absolute', left: -30, right: -30, top: `${p * 100}%`, height: 3, background: FRONT, boxShadow: `0 0 22px 6px ${ECHO}`, opacity: 0.9}} />}
    </div>
  );
};

/** act 1 text: written on by a scan bar (left→right in LTR, right→left for Arabic) */
const ScanText: React.FC<{at: number; x: number; y: number; text: string; size?: number; color?: string; mono?: boolean; dur?: number; anchor?: 'start' | 'middle'}> =
  ({at, x, y, text, size = 34, color = TXT2, mono, dur = 14, anchor = 'middle'}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const p = interpolate(t, [0, dur], [0, 1], cl);
  const rtl = !mono;
  return (
    <div style={{position: 'absolute', left: anchor === 'middle' ? x - 500 : x, top: y - size, width: 1000, textAlign: anchor === 'middle' ? 'center' : 'left',
      fontFamily: mono ? 'ui-monospace, Menlo, Consolas, monospace' : F.ar, fontWeight: mono ? 400 : 700, fontSize: size, color,
      letterSpacing: mono ? 3 : 0, direction: rtl ? 'rtl' : 'ltr',
      clipPath: rtl ? `inset(0 0 0 ${(1 - p) * 100}%)` : `inset(0 ${(1 - p) * 100}% 0 0)`}}>{text}</div>
  );
};

/** act 2: printed / slapped onto the paper (stepped 12 fps, ink offset = riso mis-registration) */
const Print: React.FC<{at: number; x: number; y: number; w: number; rot?: number; sfx?: string | null; children: React.ReactNode}> = ({at, x, y, w, rot = 0, sfx = 'paper_slap', children}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const s = Math.floor(t / 2.5) * 2.5;
  const sc = interpolate(s, [0, 5, 7.5], [1.25, 0.97, 1], cl);
  const op = interpolate(t, [0, 2], [0, 1], cl);
  return (
    <>
      {sfx && <Snd at={at + 4} s={sfx} vol={0.45} />}
      <div style={{position: 'absolute', left: x, top: y, width: w, opacity: op, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`,
        filter: `drop-shadow(5px 4px 0 rgba(255,122,0,.45))`}}>{children}</div>
    </>
  );
};

const Padlock: React.FC<{size: number; open: number; color: string; accent?: string}> = ({size, open, color, accent}) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{overflow: 'visible'}}>
    <g style={{transform: `translateY(${-open * 16}px) rotate(${-open * 28}deg)`, transformOrigin: '72px 50px', transformBox: 'view-box'}}>
      <path d="M28 52 V34 a22 22 0 0 1 44 0 V52" fill="none" stroke={open > 0.5 && accent ? accent : color} strokeWidth={8} strokeLinecap="round" />
    </g>
    <rect x={16} y={50} width={68} height={58} rx={10} fill="none" stroke={color} strokeWidth={7} />
    <circle cx={50} cy={74} r={7} fill={color} /><rect x={47} y={76} width={6} height={16} rx={3} fill={color} />
  </svg>
);

const Grid: React.FC<{opacity: number}> = ({opacity}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
    {Array.from({length: 13}, (_, i) => <line key={'v' + i} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke={ECHO} strokeOpacity={0.07} />)}
    {Array.from({length: 22}, (_, i) => <line key={'h' + i} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke={ECHO} strokeOpacity={0.07} />)}
    {[180, 300, 420].map((r) => <circle key={r} cx={540} cy={620} r={r} fill="none" stroke={ECHO} strokeOpacity={0.06} />)}
  </svg>
);

const Icon: React.FC<{kind: 'card' | 'key' | 'chat' | 'photo'; size: number; color: string}> = ({kind, size, color}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    {kind === 'card' && <><rect x={8} y={24} width={84} height={54} rx={8} /><line x1={8} y1={40} x2={92} y2={40} /><line x1={18} y1={62} x2={44} y2={62} /></>}
    {kind === 'key' && <><circle cx={30} cy={50} r={16} /><path d="M46 50 H90 M78 50 V64 M88 50 V60" /></>}
    {kind === 'chat' && <><path d="M12 22 H88 V66 H44 L26 82 V66 H12 Z" /><line x1={26} y1={40} x2={74} y2={40} /><line x1={26} y1={52} x2={60} y2={52} /></>}
    {kind === 'photo' && <><rect x={10} y={18} width={80} height={64} rx={6} /><circle cx={32} cy={38} r={8} /><path d="M14 76 L40 52 L56 66 L68 56 L88 76" /></>}
  </svg>
);

const Person: React.FC<{color: string; size: number; flip?: boolean}> = ({color, size, flip}) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 100 140" style={{transform: flip ? 'scaleX(-1)' : undefined}}>
    <circle cx={52} cy={36} r={26} fill={color} />
    <path d="M70 34 l10 8 l-9 4" fill={color} />
    <path d="M14 140 C14 92 30 72 52 72 C74 72 90 92 90 140 Z" fill={color} />
  </svg>
);

/* ---------- the film ---------- */
export const Solo003: React.FC<{manifest: Manifest}> = ({manifest}) => {
  const f = useCurrentFrame();
  const {lines, totalFrames} = soloTimeline(manifest);
  const L = lines.map((l) => ({at: fr(l.startMs), dur: fr(l.dur)}));
  const k = (i: number, frac: number) => L[i].at + Math.round(L[i].dur * frac);
  const END = totalFrames;
  const on = (a: number, b: number) => f >= a && f < b;           // scene window
  const fade = (a: number, b: number, d = 8) => interpolate(f, [a, a + d, b - d, b], [0, 1, 1, 0], cl);

  const TURN = L[6].at;                                           // «الناس رجعت للورق»
  const wipe = interpolate(f, [TURN - 4, TURN + 18], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const paper = f >= TURN - 4;
  const endBlack = interpolate(f, [END - 14, END - 2], [0, 1], cl);   // loop: last frame black = first frame

  return (
    <AbsoluteFill style={{background: '#04060B', overflow: 'hidden'}}>
      {/* ============ ACT 1 · the cold, scanned world ============ */}
      {f < TURN + 20 && (
        <AbsoluteFill>
          <Grid opacity={interpolate(f, [0, 20, L[5].at, L[5].at + 20], [0, 1, 1, 0.2], cl)} />

          {/* 1 · one lock, then it opens */}
          {on(0, L[1].at + 6) && (
            <AbsoluteFill style={{opacity: fade(0, L[1].at + 6, 6)}}>
              <ScanText at={4} x={80} y={200} text="2035 · 03:00" mono anchor="start" size={46} />
              <Scanned at={6} x={540} y={640} w={440} h={510} dur={20}>
                <Padlock size={440} color={ECHO} accent={C.orange}
                  open={interpolate(f, [k(0, 0.72), k(0, 0.72) + 8, k(0, 0.72) + 11], [0, 1.1, 1], cl)} />
              </Scanned>
              <Snd at={6} s="scan" vol={0.35} /><Snd at={k(0, 0.72)} s="click" vol={0.6} />
            </AbsoluteFill>
          )}

          {/* 2 · the quantum computer, and every lock opens */}
          {on(L[1].at, L[2].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[1].at, L[2].at + 6, 6)}}>
              <Scanned at={L[1].at + 2} x={460} y={420} w={360} h={620} dur={22}>
                <Img src={staticFile('thumbs/quantum_computer.png')} style={{width: 360, filter: 'grayscale(1) brightness(1.15) sepia(.3) hue-rotate(170deg)'}} />
              </Scanned>
              <ScanText at={k(1, 0.15)} x={680} y={420} text="QUANTUM" mono anchor="start" size={38} color={C.orange} />
              <ScanText at={k(1, 0.2)} x={680} y={470} text="COMPUTER" mono anchor="start" size={38} color={C.orange} />
              <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
                <line x1={620} y1={400} x2={670} y2={400} stroke={C.orange} strokeWidth={2} opacity={interpolate(f, [k(1, 0.15), k(1, 0.25)], [0, 1], cl)} />
              </svg>
              {Array.from({length: 12}, (_, i) => {
                const cx = 180 + (i % 4) * 240, cy = 840 + Math.floor(i / 4) * 150;
                const t0 = k(1, 0.62) + i * 2;
                return (
                  <Scanned key={i} at={k(1, 0.3)} x={cx} y={cy} w={110} h={130} dur={14}>
                    <Padlock size={110} color={f >= t0 ? C.orange : ECHO} open={interpolate(f, [t0, t0 + 6], [0, 1], cl)} />
                  </Scanned>
                );
              })}
              <Snd at={L[1].at + 2} s="scan" vol={0.35} />
              {Array.from({length: 6}, (_, i) => <Snd key={i} at={k(1, 0.62) + i * 4} s="click" vol={0.35} />)}
            </AbsoluteFill>
          )}

          {/* 3 · your bank, passwords, messages, photos → exposed */}
          {on(L[2].at, L[3].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[2].at, L[3].at + 6, 6)}}>
              {(['card', 'key', 'chat', 'photo'] as const).map((kind, i) => {
                const at = k(2, 0.04 + i * 0.17);
                const cx = 330 + (i % 2) * 420, cy = 430 + Math.floor(i / 2) * 360;
                return (
                  <React.Fragment key={kind}>
                    <Scanned at={at} x={cx} y={cy} w={230} h={230} dur={12}><Icon kind={kind} size={230} color={ECHO} /></Scanned>
                    <Scanned at={at + 8} x={cx + 100} y={cy - 90} w={70} h={80} dur={8}><Padlock size={70} color={C.orange} open={1} /></Scanned>
                  </React.Fragment>
                );
              })}
              {f >= k(2, 0.8) && (
                <div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 110, color: WARN, direction: 'rtl',
                  border: `6px solid ${WARN}`, width: 470, margin: '0 auto', borderRadius: 18, padding: '0 20px',
                  transform: `rotate(-6deg) scale(${interpolate(f - k(2, 0.8), [0, 4, 7], [1.5, 0.95, 1], cl)})`}}>مكشوف</div>
              )}
              <Snd at={k(2, 0.8)} s="paper_slap" vol={0.4} />
            </AbsoluteFill>
          )}

          {/* 4 · banks closed, the internet nobody trusts */}
          {on(L[3].at, L[4].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[3].at, L[4].at + 6, 6)}}>
              <svg width={1080} height={1300} style={{position: 'absolute', inset: 0}}>
                {/* network arcs flickering out */}
                {Array.from({length: 7}, (_, i) => {
                  const a = 120 + i * 140, b = 260 + ((i * 3) % 7) * 110;
                  const dead = f > k(3, 0.45) + i * 3;
                  const flick = dead ? (random(`n${i}${Math.floor(f / 3)}`) > 0.7 ? 0.5 : 0.08) : 0.7;
                  return <path key={i} d={`M${a} 520 Q${(a + b) / 2} ${180 + i * 20} ${b + 300} 520`} fill="none" stroke={dead ? WARN : ECHO} strokeWidth={3} opacity={flick} />;
                })}
                {/* skyline */}
                {[[60, 760, 140, 340], [220, 700, 120, 400], [360, 820, 160, 280], [540, 640, 180, 460], [740, 780, 130, 320], [890, 720, 140, 380]].map(([x, y, w, h], i) => (
                  <g key={i}>
                    <rect x={x} y={y} width={w} height={h} fill="#070B14" stroke={ECHO} strokeOpacity={0.6} strokeWidth={3} />
                    {Array.from({length: 12}, (_, j) => {
                      const wx = x + 18 + (j % 3) * ((w - 36) / 3), wy = y + 24 + Math.floor(j / 3) * 60;
                      const off = f > k(3, 0.35) + (i * 4 + j);
                      return wy < y + h - 30 ? <rect key={j} x={wx} y={wy} width={18} height={26} fill={off ? '#0d1422' : ECHO} opacity={off ? 1 : 0.55} /> : null;
                    })}
                  </g>
                ))}
                {/* the bank: shutter comes down */}
                <rect x={540} y={640} width={180} height={interpolate(f, [k(3, 0.1), k(3, 0.4)], [0, 460], {...cl, easing: Easing.out(Easing.bounce)})} fill={C.orange} opacity={0.9} />
                {Array.from({length: 14}, (_, j) => <line key={j} x1={540} x2={720} y1={660 + j * 32} y2={660 + j * 32} stroke="#04060B" strokeWidth={3}
                  opacity={660 + j * 32 < 640 + interpolate(f, [k(3, 0.1), k(3, 0.4)], [0, 460], cl) ? 0.5 : 0} />)}
              </svg>
              <ScanText at={k(3, 0.12)} x={630} y={600} text="BANK · CLOSED" mono size={32} color={C.orange} anchor="start" />
              <Snd at={k(3, 0.1)} s="whoosh_soft" vol={0.4} />
            </AbsoluteFill>
          )}

          {/* 5 · first week: fear */}
          {on(L[4].at, L[5].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[4].at, L[5].at + 6, 6)}}>
              <ScanText at={L[4].at + 2} x={80} y={200} text="WEEK 1" mono anchor="start" size={46} />
              {Array.from({length: 15}, (_, i) => {
                const jx = Math.sin((f + i * 13) / 3) * 3;
                return (
                  <Scanned key={i} at={L[4].at + 2 + (i % 5) * 2} x={200 + (i % 5) * 170 + jx} y={480 + Math.floor(i / 5) * 230} w={120} h={170} dur={10}>
                    <Person size={120} color={ECHO} flip={i % 2 === 0} />
                  </Scanned>
                );
              })}
            </AbsoluteFill>
          )}

          {/* 6 · "then something strange happened": near silence, one warm light */}
          {on(L[5].at, TURN + 20) && (
            <AbsoluteFill style={{opacity: fade(L[5].at, TURN + 20, 10)}}>
              <div style={{position: 'absolute', left: 540 - 80, top: 640 - 80, width: 160, height: 160, borderRadius: '50%',
                background: `radial-gradient(circle, ${C.orange} 0, rgba(255,122,0,.35) 35%, transparent 70%)`,
                transform: `scale(${interpolate(f, [L[5].at, L[5].at + 30], [0.2, 1], cl) * (1 + Math.sin(f / 5) * 0.04)})`}} />
              <svg width={1080} height={1300} style={{position: 'absolute', inset: 0}}>
                <path d={`M540 ${612 + Math.sin(f / 4) * 3} q-14 26 0 44 q14 -18 0 -44`} fill="#FFD9A8" opacity={interpolate(f, [L[5].at + 10, L[5].at + 25], [0, 1], cl)} />
                <rect x={526} y={660} width={28} height={110} rx={6} fill="none" stroke={ECHO} strokeWidth={3} opacity={interpolate(f, [L[5].at + 10, L[5].at + 25], [0, 0.8], cl)} />
              </svg>
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}

      {/* ============ the turn: a scan wipe rewrites the world into paper ============ */}
      {paper && (
        <AbsoluteFill style={{clipPath: `inset(0 0 ${(1 - wipe) * 100}% 0)`}}>
          <AbsoluteFill style={{background: PAPER}} />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.35, mixBlendMode: 'multiply'}}>
            <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .3  0 0 0 .55 0" /></filter>
            <rect width={1080} height={1920} filter="url(#grain)" />
          </svg>

          {/* 7 · «ورق» */}
          {on(TURN, L[7].at + 6) && (
            <AbsoluteFill style={{opacity: fade(TURN, L[7].at + 6, 6)}}>
              {[0, 1, 2].map((i) => (
                <Print key={i} at={TURN + 8 + i * 4} x={540 + (i - 1) * 30} y={720 + i * 14} w={560} rot={(i - 1) * 4} sfx={i === 2 ? 'paper_slap' : null}>
                  <div style={{height: 720, background: '#FBF6EC', border: `3px solid ${INK}`, borderRadius: 6}} />
                </Print>
              ))}
              <Print at={TURN + 20} x={540} y={640} w={900} sfx={null}>
                <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 300, color: INK, textAlign: 'center', direction: 'rtl', lineHeight: 1}}>ورق</div>
              </Print>
            </AbsoluteFill>
          )}

          {/* 8 · cash in hand, a letter with a stamp */}
          {on(L[7].at, L[8].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[7].at, L[8].at + 6, 6)}}>
              {[0, 1].map((i) => (
                <Print key={i} at={L[7].at + 4 + i * 5} x={330 + i * 40} y={430 + i * 50} w={460} rot={-8 + i * 6} sfx={i ? null : 'paper_slap'}>
                  <div style={{height: 230, background: '#DCE6D2', border: `4px solid ${INK}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px'}}>
                    <div style={{width: 120, height: 120, borderRadius: '50%', border: `4px solid ${INK}`}} />
                    <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 110, color: INK}}>١٠</div>
                  </div>
                </Print>
              ))}
              <Print at={k(7, 0.55)} x={680} y={900} w={560} rot={5}>
                <svg width={560} height={360} viewBox="0 0 560 360">
                  <rect x={4} y={4} width={552} height={352} rx={10} fill="#FBF6EC" stroke={INK} strokeWidth={6} />
                  <path d="M4 4 L280 200 L556 4" fill="none" stroke={INK} strokeWidth={6} />
                  <rect x={430} y={40} width={90} height={110} fill={INK2} stroke={INK} strokeWidth={4} strokeDasharray="8 6" />
                  <circle cx={420} cy={150} r={50} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
                </svg>
              </Print>
              <Snd at={k(7, 0.55)} s="tape" vol={0.35} />
            </AbsoluteFill>
          )}

          {/* 9 · the corner shop's debt notebook */}
          {on(L[8].at, L[9].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[8].at, L[9].at + 6, 6)}}>
              <Print at={L[8].at + 3} x={540} y={640} w={760} rot={-2}>
                <div style={{height: 900, background: '#FBF6EC', border: `5px solid ${INK}`, borderRadius: 10,
                  backgroundImage: `repeating-linear-gradient(0deg, transparent 0 88px, rgba(30,42,90,.25) 88px 91px)`, padding: '60px 50px', direction: 'rtl'}}>
                  <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 64, color: INK2}}>دفتر الدَّين</div>
                  {['أبو أحمد — ٣ دنانير', 'أم سامي — دينار ونص', 'خبز وحليب — ٢'].map((s, i) => {
                    const p = interpolate(f, [k(8, 0.25 + i * 0.2), k(8, 0.4 + i * 0.2)], [0, 1], cl);
                    return <div key={s} style={{fontFamily: F.ar, fontWeight: 700, fontSize: 56, color: INK, marginTop: 52, clipPath: `inset(0 0 0 ${(1 - p) * 100}%)`, transform: `rotate(${(i - 1) * 0.8}deg)`}}>{s}</div>;
                  })}
                </div>
              </Print>
            </AbsoluteFill>
          )}

          {/* 10 · dad remembers the numbers by heart */}
          {on(L[9].at, L[10].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[9].at, L[10].at + 6, 6)}}>
              <Print at={L[9].at + 3} x={540} y={760} w={380}><Person size={380} color={INK} /></Print>
              {['٠٧٩٥٤٢…', '٠٧٧٨١٣…', '٠٦٤٦٢٢…', '٠٧٨٩٠١…'].map((n, i) => (
                <Print key={n} at={k(9, 0.3 + i * 0.12)} x={[230, 850, 200, 880][i]} y={[340, 380, 620, 660][i]} w={330} rot={(i % 2 ? 6 : -6)} sfx={i % 2 ? null : 'pop'}>
                  <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 62, color: i === 1 ? INK2 : INK, textAlign: 'center'}}>{n}</div>
                </Print>
              ))}
            </AbsoluteFill>
          )}

          {/* 11 · a secret is told face to face, and that's it */}
          {on(L[10].at, L[11].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[10].at, L[11].at + 6, 6)}}>
              <Print at={L[10].at + 3} x={300} y={720} w={300}><Person size={300} color={INK} /></Print>
              <Print at={L[10].at + 7} x={780} y={720} w={300} sfx={null}><Person size={300} color={INK2} flip /></Print>
              <Print at={k(10, 0.45)} x={540} y={400} w={260} sfx="pop">
                <svg width={260} height={170} viewBox="0 0 260 170"><path d="M10 10 H250 V120 H150 L120 160 L110 120 H10 Z" fill="#FBF6EC" stroke={INK} strokeWidth={6} />
                  {[80, 130, 180].map((x) => <circle key={x} cx={x} cy={65} r={11} fill={INK} />)}</svg>
              </Print>
            </AbsoluteFill>
          )}

          {/* 12 · slower, calmer: no notifications */}
          {on(L[11].at, L[12].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[11].at, L[12].at + 6, 6)}}>
              <Print at={L[11].at + 3} x={540} y={560} w={520}>
                <svg width={520} height={520} viewBox="0 0 100 100">
                  <circle cx={50} cy={50} r={46} fill="#FBF6EC" stroke={INK} strokeWidth={3} />
                  {Array.from({length: 12}, (_, i) => <line key={i} x1={50} y1={8} x2={50} y2={14} stroke={INK} strokeWidth={2} transform={`rotate(${i * 30} 50 50)`} />)}
                  <line x1={50} y1={50} x2={50} y2={24} stroke={INK} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${f * 0.15} 50 50)`} />
                  <line x1={50} y1={50} x2={50} y2={32} stroke={INK2} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${120 + f * 0.0125} 50 50)`} />
                </svg>
              </Print>
              <Print at={k(11, 0.55)} x={880} y={290} w={150} sfx="pop">
                <div style={{width: 150, height: 150, borderRadius: '50%', background: INK2, color: '#fff', fontFamily: F.en, fontWeight: 800, fontSize: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `5px solid ${INK}`}}>0</div>
              </Print>
              <Print at={k(11, 0.7)} x={540} y={1000} w={900} sfx={null}>
                <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 58, color: INK, textAlign: 'center', direction: 'rtl', whiteSpace: 'nowrap'}}>لا إشعارات · لا سكرين تايم</div>
              </Print>
            </AbsoluteFill>
          )}

          {/* 13 · "this is imagination" — today, new quantum-safe locks are being built */}
          {on(L[12].at, L[13].at + 6) && (
            <AbsoluteFill style={{opacity: fade(L[12].at, L[13].at + 6, 6)}}>
              <Print at={L[12].at + 3} x={540} y={330} w={560} rot={-7}>
                <div style={{border: `8px solid ${INK2}`, color: INK2, fontFamily: F.ar, fontWeight: 900, fontSize: 150, textAlign: 'center', borderRadius: 18, direction: 'rtl', lineHeight: 1.25}}>تخيّل</div>
              </Print>
              <Print at={k(12, 0.5)} x={540} y={800} w={330} sfx={null}>
                <Padlock size={330} color={INK} accent={INK2} open={interpolate(f, [k(12, 0.5), k(12, 0.75)], [1, 0], {...cl, easing: Easing.in(Easing.cubic)})} />
              </Print>
              <Snd at={k(12, 0.75)} s="click" vol={0.6} />
              <Print at={k(12, 0.78)} x={540} y={1080} w={600} sfx={null}>
                <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: INK, textAlign: 'center'}}>POST-QUANTUM LOCKS</div>
              </Print>
            </AbsoluteFill>
          )}

          {/* 14 · the question */}
          {f >= L[13].at && (
            <AbsoluteFill>
              <Print at={L[13].at + 6} x={540} y={430} w={900} sfx="paper_slap">
                <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 170, color: INK, textAlign: 'center', direction: 'rtl'}}>تزعل؟</div>
              </Print>
              <Print at={k(13, 0.65)} x={540} y={760} w={900} sfx="paper_slap">
                <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 170, color: INK2, textAlign: 'center', direction: 'rtl'}}>ولا ترتاح؟</div>
              </Print>
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}
      {paper && wipe < 1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: `${wipe * 100}%`, height: 4, background: C.orange, boxShadow: `0 0 30px 10px rgba(255,122,0,.6)`}} />
      )}
      <Snd at={TURN - 4} s="paper_rip" vol={0.5} />

      {/* captions band + captions */}
      <AbsoluteFill style={{pointerEvents: 'none', background: `linear-gradient(to bottom, transparent 0, transparent 1150px, ${f >= TURN ? INK : '#04060B'} 1300px, ${f >= TURN ? INK : '#04060B'} 100%)`}} />
      {lines.map((l) => (
        <Sequence key={l.line.id} from={fr(l.startMs)} durationInFrames={fr(l.dur) + 8} layout="none">
          {l.line.audio && <Audio src={staticFile(l.line.audio.file)} />}
          <div style={{position: 'absolute', top: 1300, left: 40, width: 920, height: 260}}>
            <Subtitles words={l.words} vertical />
          </div>
        </Sequence>
      ))}

      {/* music: cold bed → silence at the turn → warm bed */}
      <Audio src={staticFile('music/tension.mp3')} volume={(x) => interpolate(x, [0, 15, L[5].at, L[5].at + 25], [0, 0.11, 0.11, 0], cl)} />
      <Sequence from={TURN} layout="none">
        <Audio src={staticFile('music/reflective.mp3')} volume={(x) => interpolate(x, [0, 20, END - TURN - 20, END - TURN], [0, 0.12, 0.12, 0], cl)} />
      </Sequence>

      <AbsoluteFill style={{background: '#04060B', opacity: endBlack, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
