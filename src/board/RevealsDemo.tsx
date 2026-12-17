// The house media reveals side by side: Paper Tear (Vox) · Tape Slap (scrapbook) · Scan (Mahmoud.exe). Bubble has its own demo.
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {C, F} from '../brand';
import {BoardSurface, Write} from './kit';
import {PaperTear, ScanReveal, TapeSlap} from './reveals';

export const REVEALS_DEMO_FRAMES = 330;
const Tag: React.FC<{n: string}> = ({n}) => (
  <div style={{position: 'absolute', left: 40, top: 34, fontFamily: F.en, fontWeight: 800, fontSize: 34, color: C.mist, direction: 'ltr'}}>{n}</div>
);
const Board: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}><div style={{position: 'absolute', transform: 'translate(-400px,-300px)'}}><BoardSurface /></div>{children}</AbsoluteFill>
);

export const RevealsDemo: React.FC = () => (
  <AbsoluteFill style={{background: C.night}}>
    <Sequence durationInFrames={110}>
      <Board>
        <Write at={-9999} x={1360} y={190} text="وكالة الأمن القومي" size={64} />
        <PaperTear at={8} x={640} y={560} w={760} src="thumbs/photo_nsa_hq.jpg" caption="NSA · ميريلاند" />
        <PaperTear at={44} x={1400} y={560} w={560} rot={4} src="thumbs/quantum_computer_nyt.jpg" bw={false} />
        <Tag n="2 · Paper Tear (Vox)" />
      </Board>
    </Sequence>
    <Sequence from={110} durationInFrames={110}>
      <Board>
        <TapeSlap at={6} x={700} y={560} w={720} src="thumbs/tweet_musk_dec6.png" rot={-3} tape="tl" />
        <TapeSlap at={40} x={1390} y={560} w={420} src="thumbs/photo_peter_shor.jpg" rot={5} bw caption="بيتر شور · 1994" />
        <Tag n="3 · Tape Slap (scrapbook)" />
      </Board>
    </Sequence>
    <Sequence from={220} durationInFrames={110}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${C.navy}, ${C.night} 75%)`}}>
        <ScanReveal at={6} x={720} y={520} w={760} h={500} src="thumbs/quantum_computer_nyt.jpg" label="quantum_computer.jpg" caption="حاسوب كمّي" />
        <ScanReveal at={42} x={1480} y={520} w={520} h={560} src="thumbs/photo_peter_shor.jpg" bw label="shor_1994.jpg" />
        <Tag n="4 · Scan (Mahmoud.exe)" />
      </AbsoluteFill>
    </Sequence>
  </AbsoluteFill>
);
