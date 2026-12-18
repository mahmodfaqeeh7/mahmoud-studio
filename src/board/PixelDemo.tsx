// PixelFX demo: five pixel effects, each tied to a channel idea, vertical Short format.
import React from 'react';
import {AbsoluteFill, interpolate, Sequence} from 'remotion';
import {C, F} from '../brand';
import {PixelSprite} from './pixel';
import {Bubble} from './bubble';

const SEGS = [
  {name: 'glitch-act', label: 'إشارتك بتتقطّع', len: 75, scale: 9, y: 1080},
  {name: 'coin-collect', label: 'وين راحت المصاري؟', len: 78, scale: 6, y: 1060},
  {name: 'time-stop', label: 'الوقت… وقف', len: 105, scale: 5, y: 1000},
  {name: 'ice-shatter', label: 'القفل انكسر', len: 84, scale: 4.5, y: 1000},
  {name: 'emp-blast', label: 'التشفير طار', len: 96, scale: 5.5, y: 1060},
];
const starts = SEGS.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + SEGS[i - 1].len : 0], []);
export const PIXEL_DEMO_FRAMES = starts[SEGS.length - 1] + SEGS[SEGS.length - 1].len;

export const PixelDemo: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, ${C.navy}, ${C.night} 70%)`}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: .12}}>
      {Array.from({length: 13}, (_, i) => <line key={i} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke={C.mist} />)}
      {Array.from({length: 22}, (_, i) => <line key={'h' + i} x1={0} y1={i * 90} x2={1080} y2={i * 90} stroke={C.mist} />)}
    </svg>
    {SEGS.map((s, i) => (
      <Sequence key={s.name} from={starts[i]} durationInFrames={s.len}>
        <PixelSprite name={s.name} at={0} x={540} y={s.y} scale={s.scale} loop={false} />
        <Bubble at={4} x={540} y={420} w={900} sfx={i % 2 ? 'pop_hi' : 'pop'} ring={false}>
          <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 96, color: C.paper, textAlign: 'center', direction: 'rtl'}}>{s.label}</div>
        </Bubble>
      </Sequence>
    ))}
    {starts.slice(1).map((st) => (
      <Sequence key={st} from={st - 6} durationInFrames={33}><PixelSprite name="cartoon-pow" at={0} x={540} y={1500} scale={3} loop={false} /></Sequence>
    ))}
    <div style={{position: 'absolute', bottom: 80, width: '100%', textAlign: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 30, color: C.mist, opacity: .6}}>pixel FX</div>
  </AbsoluteFill>
);
