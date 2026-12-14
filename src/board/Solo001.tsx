// Standalone Short 001 — «ليش كل إشي بينتهي بـ 99؟» · vertical endless board (skills: mahmoud-board, mahmoud-short-standalone)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../brand';
import {Subtitles} from '../components/Subtitles';
import type {Manifest} from '../lib/manifest';
import {Arrow, BoardSurface, camAt, Pop, Stamp, Stop, Strike, Write} from './kit';
import manifestJson from '../../episodes/solo-001-price99/manifest.json';

export const SOLO001 = manifestJson as unknown as Manifest;
const FPS = 30;
const GAP_MS = 250, LEAD_MS = 150, TAIL_MS = 700;

type W = {text: string; startMs: number; endMs: number};
/** line timeline from the voice (or an estimate when there is no audio yet, for previews) */
export const soloTimeline = (m: Manifest) => {
  let t = LEAD_MS;
  const lines = m.scenes.flatMap((s) => s.lines).map((l) => {
    const dur = l.audio?.durationMs ?? Math.round([...l.text].length * 72);
    const words: W[] = l.words ?? (() => {   // estimated words for silent previews
      const ws = l.text.split(/\s+/); const per = dur / ws.length;
      return ws.map((w, i) => ({text: w, startMs: Math.round(i * per), endMs: Math.round((i + 0.9) * per)}));
    })();
    const o = {line: l, startMs: t, dur, words};
    t += dur + GAP_MS;
    return o;
  });
  return {lines, totalFrames: Math.ceil(((t - GAP_MS + TAIL_MS) / 1000) * FPS)};
};

const fr = (ms: number) => Math.round((ms / 1000) * FPS);

export const Solo001: React.FC<{manifest: Manifest}> = ({manifest}) => {
  const f = useCurrentFrame();
  const {lines, totalFrames} = soloTimeline(manifest);
  const L = lines.map((l) => ({at: fr(l.startMs), dur: fr(l.dur)}));
  const k = (i: number, frac: number) => L[i].at + Math.round(L[i].dur * frac);  // a point inside line i
  const END = totalFrames;

  const stops: Stop[] = [
    {at: 0, x: 1000, y: 1000},
    {at: L[1].at, x: 1080, y: 1790},                 // down ~41%
    {at: L[2].at, x: 1500, y: 2370},                 // right-down ~39% / 30%
    {at: L[3].at, x: 1150, y: 2970},                 // left-down
    {at: L[4].at, x: 1100, y: 3640},                 // down ~35%
    {at: L[5].at, x: 1450, y: 4270},                 // right-down
    {at: L[6].at, x: 1330, y: 3980, s: 0.74, move: 18}, // step back: two ideas in one frame
    {at: L[7].at, x: 1000, y: 1000, s: 1, move: 34},  // fly back to the start (loop)
  ];
  const cam = camAt(f, stops);
  const ANCHOR_X = 470, ANCHOR_Y = 690;   // content sits above the captions, clear of the right-side buttons

  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0',
        transform: `translate(${ANCHOR_X}px, ${ANCHOR_Y}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`}}>
        <BoardSurface />

        {/* M1 · frame 0 is already the hook (no fade-in) */}
        <Write still at={0} x={1000} y={640} text="أي واحد أرخص؟" size={58} color={C.mist} weight={700} />
        <Write still at={0} x={1000} y={850} text="9.99" size={220} font={F.en} weight={800} ltr />
        <Write still at={0} x={1000} y={1010} text="ولا" size={72} color={C.mist} />
        <Write still at={0} x={1000} y={1160} text="10" size={220} font={F.en} weight={800} ltr />
        <Pop still at={0} x={1330} y={1000} rot={8}><div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 190, color: C.orange}}>؟</div></Pop>

        {/* M2 · the brain reads the first digit and stops */}
        <Arrow at={L[1].at} from={[860, 1240]} to={[880, 1560]} bend={-60} out={END - 12} />
        <Pop at={L[1].at + 4} x={1080} y={1770}>
          <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 240, direction: 'ltr', color: C.paper}}>
            <span style={{color: C.orange}}>9</span><span style={{opacity: 0.25}}>.99</span>
          </div>
        </Pop>
        <Pop at={k(1, 0.35)} x={880} y={1760} from="scale">
          <div style={{width: 250, height: 250, borderRadius: 125, border: `12px solid ${C.cobalt}`, boxShadow: `0 0 40px ${C.cobalt}`}} />
        </Pop>
        <Pop at={k(1, 0.35)} x={1020} y={1915} rot={45}><div style={{width: 120, height: 22, borderRadius: 11, background: C.cobalt}} /></Pop>
        <Write at={k(1, 0.6)} x={1080} y={2010} text="أول رقم… وبس" size={64} />

        {/* M3 · "nine and a bit" */}
        <Pop at={L[2].at + 2} x={1280} y={2160} from="scale"><div style={{width: 34, height: 34, borderRadius: 17, background: C.paper}} /></Pop>
        <Pop at={L[2].at + 5} x={1330} y={2215} from="scale"><div style={{width: 50, height: 50, borderRadius: 25, background: C.paper}} /></Pop>
        <Pop at={L[2].at + 8} x={1520} y={2330} from="scale">
          <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 92, color: C.night, background: C.paper, borderRadius: 70, padding: '30px 60px'}}>تسعة وشوية</div>
        </Pop>
        <Write at={k(2, 0.7)} x={1520} y={2530} text="مش عشرة" size={70} color={C.mist} />
        <Strike at={k(2, 0.85)} x={1520} y={2530} w={330} />

        {/* M4 · the name, Arabic + English */}
        <Arrow at={L[3].at} from={[1380, 2600]} to={[1250, 2800]} bend={50} />
        <Write at={L[3].at + 4} x={1150} y={2860} text="اسمه العلمي" size={46} color={C.mist} weight={700} />
        <Write at={L[3].at + 10} x={1150} y={2985} text="تحيّز الرقم الأول" size={98} hi="الأول" />
        <Write at={k(3, 0.62)} x={1150} y={3110} text="Left-Digit Bias" size={66} font={F.en} weight={800} color={C.mist} ltr />

        {/* M5 · the field experiment */}
        <Pop at={L[4].at + 3} x={1100} y={3620} rot={2}>
          <div style={{width: 620, background: C.paper, borderRadius: 20, padding: '30px 40px', boxShadow: '0 30px 60px rgba(0,0,0,.5)', direction: 'rtl', textAlign: 'right'}}>
            <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 54, color: C.night}}>كتالوج ملابس</div>
            <div style={{height: 3, background: '#ccc', margin: '14px 0 6px'}} />
            {[0, 1, 2].map((r) => {
              const o = interpolate(f - k(4, 0.62 + r * 0.1), [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
              return (
                <div key={r} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: F.ar, fontWeight: 700, fontSize: 44, color: '#333', margin: '10px 0'}}>
                  <span>تجربة {['١', '٢', '٣'][r]}</span>
                  <span style={{opacity: o, color: C.orange, fontWeight: 900}}>المبيعات ▲</span>
                </div>
              );
            })}
            <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 24, color: '#888', direction: 'ltr', textAlign: 'left', marginTop: 10}}>Anderson &amp; Simester, 2003</div>
          </div>
        </Pop>
        <Pop at={k(4, 0.4)} x={1390} y={3370} rot={-14} from="scale">
          <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 64, color: C.night, background: C.orange, borderRadius: 14, padding: '4px 26px', direction: 'ltr'}}>…9</div>
        </Pop>

        {/* M6 · the twist: Arabic right→left, numbers left→right */}
        <Write at={L[5].at + 4} x={1450} y={4120} text="عربي" size={120} />
        <Arrow at={k(5, 0.25)} from={[1660, 4235]} to={[1240, 4235]} bend={0} />
        <Write at={k(5, 0.3)} x={1450} y={4300} text="من اليمين" size={44} color={C.mist} weight={700} />
        <Write at={k(5, 0.58)} x={1450} y={4440} text="1 2 3" size={120} font={F.en} weight={800} ltr />
        <Arrow at={k(5, 0.62)} from={[1240, 4555]} to={[1660, 4555]} bend={0} color={C.orange} />
        <Write at={k(5, 0.68)} x={1450} y={4620} text="من الشمال" size={44} color={C.mist} weight={700} />

        {/* M7 · it works on us too */}
        <Stamp at={L[6].at + 8} x={1560} y={3975} text="علينا كمان" size={100} rot={-9} />

        {/* M8 · back to the start: read it as ten (fades out so the last frame = the first frame) */}
        <Stamp at={k(7, 0.72)} x={1000} y={1010} text="يعني: عشرة" size={104} rot={-8} out={END - 12} />
      </div>

      {/* caption band: darkens the board under the subtitles */}
      <AbsoluteFill style={{pointerEvents: 'none', background: `linear-gradient(to bottom, transparent 0, transparent 1150px, ${C.night} 1300px, ${C.night} 100%)`}} />
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen',
        background: `radial-gradient(ellipse 60% 35% at ${45 + Math.sin(f / 90) * 6}% ${36 + Math.cos(f / 110) * 4}%, rgba(11,75,212,.28), transparent 70%)`}} />

      {/* voice + subtitles (screen space) */}
      {lines.map((l) => (
        <Sequence key={l.line.id} from={fr(l.startMs)} durationInFrames={fr(l.dur) + 8} layout="none">
          {l.line.audio && <Audio src={staticFile(l.line.audio.file)} />}
          <div style={{position: 'absolute', top: 1300, left: 40, width: 920, height: 260}}>
            <Subtitles words={l.words} vertical />
          </div>
        </Sequence>
      ))}
      <Audio src={staticFile('music/pulse.mp3')} volume={(fr2) => interpolate(fr2, [0, 15, END - 20, END], [0, 0.1, 0.1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};
