// Standalone Short 002 — «مرض بينتقل من الشاشة» · vertical endless board (skills: mahmoud-board, mahmoud-short-standalone)
// Respectful tone: about the power of the screen, not mocking Tourette syndrome. The YouTuber is drawn, never shown or named.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../brand';
import {Subtitles} from '../components/Subtitles';
import type {Manifest} from '../lib/manifest';
import {Arrow, BoardSurface, camAt, ease, Pop, Stamp, Stop, Write} from './kit';
import {soloTimeline} from './Solo001';
import manifestJson from '../../episodes/solo-002-screen-illness/manifest.json';

export const SOLO002 = manifestJson as unknown as Manifest;
const FPS = 30;
const fr = (ms: number) => Math.round((ms / 1000) * FPS);

/** same jerk, same moment, for every head (that IS the story) */
const jerk = (f: number) => {
  const t = (f - 10 + 9000) % 54;
  return t < 7 ? Math.sin((t / 7) * Math.PI) * 16 : 0;
};

const Head: React.FC<{hair: string; size?: number; tilt?: number; still?: boolean}> = ({hair, size = 170, tilt = 0}) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{transform: `rotate(${tilt}deg)`, transformOrigin: '50% 90%'}}>
    <ellipse cx={50} cy={60} rx={36} ry={42} fill="#e9d2b5" />
    <path d="M14 55 C14 20 86 20 86 55 C80 38 64 30 50 32 C36 30 20 38 14 55 Z" fill={hair} />
    <circle cx={37} cy={62} r={4.5} fill={C.night} />
    <circle cx={63} cy={62} r={4.5} fill={C.night} />
    <path d="M38 82 Q50 90 62 82" stroke={C.night} strokeWidth={4} fill="none" strokeLinecap="round" />
    <rect x={30} y={100} width={40} height={15} rx={6} fill={C.cobalt} />
  </svg>
);

const Avatar: React.FC<{size?: number}> = ({size = 300}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={48} fill={C.navy} stroke={C.cobalt} strokeWidth={3} />
    <circle cx={50} cy={40} r={17} fill={C.mist} />
    <path d="M20 86 C24 64 76 64 80 86 Z" fill={C.mist} />
    <path d="M58 14 L50 30 L57 30 L48 46" stroke={C.orange} strokeWidth={4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);

/** the YouTuber's profile picture (provided by Mahmoud; kept out of git) */
const Pfp: React.FC<{size: number}> = ({size}) => (
  <Img src={staticFile('thumbs/yt_tourette_pfp.png')} style={{width: size, height: size, borderRadius: '50%', boxShadow: `0 0 0 8px ${C.night}, 0 0 0 14px ${C.cobalt}`}} />
);

export const Solo002: React.FC<{manifest: Manifest}> = ({manifest}) => {
  const f = useCurrentFrame();
  const {lines, totalFrames} = soloTimeline(manifest);
  const L = lines.map((l) => ({at: fr(l.startMs), dur: fr(l.dur)}));
  const k = (i: number, frac: number) => L[i].at + Math.round(L[i].dur * frac);
  const END = totalFrames;

  const stops: Stop[] = [
    {at: 0, x: 1000, y: 960},
    {at: L[1].at, x: 1000, y: 1650},                 // down ~36%
    {at: L[2].at, x: 1400, y: 2280},                 // right-down
    {at: L[3].at, x: 1050, y: 2930},                 // left-down
    {at: L[4].at, x: 1450, y: 3600},                 // right-down
    {at: L[5].at, x: 1050, y: 4420},                 // left-down
    {at: L[6].at, x: 1420, y: 5000},                 // right-down
    {at: L[7].at, x: 1050, y: 5620},                 // left-down
    {at: L[8].at, x: 1000, y: 960, s: 1, move: 36},  // fly back to the start (loop)
  ];
  const cam = camAt(f, stops);
  const heads = ['#1b1b1b', '#5a3a22', '#2b2b2b', '#7a4b2a', '#141414', '#3d2a1a'];
  const hx = [770, 1000, 1230], hy = [790, 1060];
  const counter = Math.round(interpolate(f, [k(6, 0.35), k(6, 0.8)], [0, 6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}));
  const bar = ease(Math.min(1, Math.max(0, (f - k(7, 0.55)) / 20)));

  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0',
        transform: `translate(470px, 690px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`}}>
        <BoardSurface />

        {/* 1 · frame 0: six teenagers, the same movement at the same moment */}
        <Write still at={0} x={1000} y={560} text="نفس الحركة… بنفس اللحظة" size={56} color={C.mist} weight={700} />
        {heads.map((h, i) => (
          <div key={i} style={{position: 'absolute', left: hx[i % 3] - 85, top: hy[Math.floor(i / 3)] - 98}}>
            <Head hair={h} tilt={jerk(f)} />
          </div>
        ))}
        <Pop still at={0} x={1390} y={720} rot={8}><div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 170, color: C.orange}}>؟</div></Pop>

        {/* 2 · one YouTube channel, arrows to every head */}
        <Pop at={L[1].at + 4} x={1000} y={1700} out={END - 14}>
          <div style={{width: 520, height: 300, borderRadius: 34, background: C.navy, border: `5px solid ${C.cobalt}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 60px ${C.cobalt}55`}}>
            <div style={{width: 0, height: 0, borderTop: '55px solid transparent', borderBottom: '55px solid transparent', borderLeft: `90px solid ${C.paper}`, marginLeft: 20}} />
          </div>
        </Pop>
        {hx.map((x, i) => <Arrow key={i} at={k(1, 0.35) + i * 4} from={[1000 + (i - 1) * 140, 1540]} to={[x, 1215]} bend={i === 1 ? 0 : (i - 1) * 40} color={i === 1 ? C.orange : C.mist} out={END - 14} />)}
        <Write at={k(1, 0.55)} x={1000} y={1920} text="قناة يوتيوب وحدة" size={64} />

        {/* 3 · the YouTuber (drawn, not named) */}
        <Arrow at={L[2].at} from={[1270, 1830]} to={[1330, 2050]} bend={-50} />
        <Pop at={L[2].at + 4} x={1400} y={2210} from="scale"><Pfp size={300} /></Pop>
        <Write at={k(2, 0.25)} x={1400} y={2420} text="يوتيوبر عنده متلازمة توريت" size={58} />
        <Write at={k(2, 0.62)} x={1400} y={2520} text="+٢ مليون مشترك" size={48} color={C.mist} weight={700} />

        {/* 4 · Hannover doctors: everyone watched the videos */}
        <Pop at={L[3].at + 3} x={1050} y={2920} rot={-2}>
          <div style={{width: 640, background: C.paper, borderRadius: 20, padding: '28px 40px', boxShadow: '0 30px 60px rgba(0,0,0,.5)', direction: 'rtl', textAlign: 'right'}}>
            <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 30, color: '#555', direction: 'ltr', textAlign: 'left'}}>Hannover Medical School</div>
            <div style={{height: 3, background: '#ccc', margin: '14px 0 6px'}} />
            {[0, 1, 2, 3].map((r) => {
              const o = interpolate(f - k(3, 0.5 + r * 0.09), [0, 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
              return (
                <div key={r} style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.ar, fontWeight: 700, fontSize: 40, color: '#333', margin: '8px 0'}}>
                  <span>مريض {['١', '٢', '٣', '٤'][r]}</span>
                  <span style={{opacity: o, color: C.orange, fontWeight: 900}}>شاف الفيديوهات ✓</span>
                </div>
              );
            })}
          </div>
        </Pop>

        {/* 5 · not Tourette: a copy (+ a similar US case on TV, 2012 — faces blurred) */}
        <Pop at={L[4].at + 3} x={1450} y={3330} rot={-2}>
          <div style={{width: 560, padding: 10, background: C.paper, borderRadius: 14, boxShadow: '0 30px 60px rgba(0,0,0,.5)'}}>
            <Img src={staticFile('thumbs/news_leroy_blur.jpg')} style={{width: 540, height: 405, display: 'block', borderRadius: 6}} />
          </div>
        </Pop>
        <Write at={L[4].at + 10} x={1450} y={3575} text="حالة مشابهة · أمريكا 2012" size={36} color={C.mist} weight={700} />
        <Pop at={k(4, 0.5)} x={1270} y={3770} from="scale"><Pfp size={200} /></Pop>
        <Write at={k(4, 0.52)} x={1270} y={3910} text="الأصل" size={44} color={C.mist} weight={700} />
        <Write at={k(4, 0.56)} x={1450} y={3770} text="=" size={110} font={F.en} weight={800} ltr />
        <Pop at={k(4, 0.6)} x={1630} y={3760} from="scale"><Head hair="#5a3a22" size={180} tilt={jerk(f)} /></Pop>
        <Write at={k(4, 0.62)} x={1630} y={3910} text="النسخة" size={44} color={C.mist} weight={700} />
        <Stamp at={k(4, 0.82)} x={1450} y={4015} text="من الشاشة" size={80} rot={-7} out={L[5].at + 6} />

        {/* 6 · the name, Arabic + English */}
        <Arrow at={L[5].at} from={[1380, 4100]} to={[1200, 4250]} bend={40} />
        <Write at={L[5].at + 6} x={1050} y={4340} text="المرض الجماعي" size={100} hi="الجماعي" />
        <Write at={L[5].at + 14} x={1050} y={4460} text="المنقول عبر السوشيال ميديا" size={64} />
        <Write at={k(5, 0.6)} x={1050} y={4570} text="Mass Social Media-Induced Illness" size={40} font={F.en} weight={800} color={C.mist} ltr />

        {/* 7 · TikTok: 6 billion views */}
        <Pop at={L[6].at + 2} x={1190} y={4850} from="scale" rot={-6}>
          <div style={{width: 150, height: 150, borderRadius: 34, background: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(0,0,0,.45)'}}>
            <Img src={staticFile('thumbs/logo_tiktok.png')} style={{width: 132, height: 132}} />
          </div>
        </Pop>
        <Pop at={L[6].at + 8} x={1490} y={4850} from="scale">
          <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 60, color: C.paper, background: C.navy, border: `4px solid ${C.cobalt}`, borderRadius: 50, padding: '6px 40px'}}>#توريت</div>
        </Pop>
        <Pop at={k(6, 0.3)} x={1420} y={5020}>
          <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 210, color: C.orange, direction: 'ltr', lineHeight: 1}}>+{counter}B</div>
        </Pop>
        <Write at={k(6, 0.55)} x={1420} y={5170} text="مشاهدة على تيك توك" size={56} />

        {/* 8 · clinics: 5% → 35% */}
        <Arrow at={L[7].at} from={[1580, 5240]} to={[1330, 5470]} bend={-40} />
        {[{l: 'قبل', v: 5, x: 900}, {l: 'بعد', v: 35, x: 1200}].map((b, i) => {
          const p = i === 0 ? ease(Math.min(1, Math.max(0, (f - k(7, 0.3)) / 16))) : bar;
          const h = b.v * 11 * p;
          return (
            <React.Fragment key={b.l}>
              {(i === 0 ? f >= k(7, 0.3) : f >= k(7, 0.55)) && (
                <>
                  <div style={{position: 'absolute', left: b.x - 75, top: 5880 - h, width: 150, height: h, borderRadius: 14, background: i ? C.orange : C.cobalt}} />
                  <div style={{position: 'absolute', left: b.x - 120, top: 5880 - h - 100, width: 240, textAlign: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 70, color: i ? C.orange : C.paper}}>{Math.round(b.v * p)}%</div>
                  <div style={{position: 'absolute', left: b.x - 120, top: 5900, width: 240, textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 50, color: C.mist}}>{b.l}</div>
                </>
              )}
            </React.Fragment>
          );
        })}
        <Write at={k(7, 0.15)} x={1050} y={5370} text="الحالات بالعيادات" size={56} />

        {/* 9 · back to the start: "only from the screen" (fades so the last frame = the first) */}
        <Stamp at={k(8, 0.6)} x={1000} y={930} text="بس من الشاشة" size={96} rot={-8} out={END - 12} />
      </div>

      <AbsoluteFill style={{pointerEvents: 'none', background: `linear-gradient(to bottom, transparent 0, transparent 1150px, ${C.night} 1300px, ${C.night} 100%)`}} />
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen',
        background: `radial-gradient(ellipse 60% 35% at ${45 + Math.sin(f / 90) * 6}% ${36 + Math.cos(f / 110) * 4}%, rgba(11,75,212,.28), transparent 70%)`}} />

      {lines.map((l) => (
        <Sequence key={l.line.id} from={fr(l.startMs)} durationInFrames={fr(l.dur) + 8} layout="none">
          {l.line.audio && <Audio src={staticFile(l.line.audio.file)} />}
          <div style={{position: 'absolute', top: 1300, left: 40, width: 920, height: 260}}>
            <Subtitles words={l.words} vertical />
          </div>
        </Sequence>
      ))}
      <Audio src={staticFile('music/mystery.mp3')} volume={(x) => interpolate(x, [0, 15, END - 20, END], [0, 0.1, 0.1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};
