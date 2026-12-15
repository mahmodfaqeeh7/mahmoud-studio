// Demo of real media on the endless board, "Vox style" (photos as cut-outs, marker, circles, logo tiles) + faster pacing.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from '../brand';
import {BoardSurface, camAt, Write} from './kit';
import {Circle, Highlight, LogoTile, VoxPhoto} from './vox';

export const VOX_DEMO_FRAMES = 430;
const logos = ['amazon', 'apple', 'google', 'microsoft', 'openai', 'anthropic', 'cloudflare', 'oracle'];

export const VoxDemo: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, [
    {at: 0, x: 900, y: 640},
    {at: 112, x: 1520, y: 860},
    {at: 205, x: 1080, y: 1420},
    {at: 305, x: 1820, y: 1560},
    {at: 395, x: 1320, y: 1150, s: 0.5, move: 30},
  ]);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', transformOrigin: '0 0', transform: `translate(960px, 540px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`}}>
        <BoardSurface />
        {/* 1 · NSA */}
        <VoxPhoto at={4} x={760} y={600} src="thumbs/photo_nsa_hq.jpg" w={760} rot={-3} bw credit="NSA · public domain" />
        <Write at={28} x={1440} y={520} text="وكالة الأمن القومي" size={64} />
        <Write at={38} x={1440} y={600} text="NSA" size={58} font={F.en} weight={800} color={C.orange} ltr />
        <Write at={52} x={1440} y={680} text="2 ديسمبر 2026" size={40} color={C.mist} weight={700} />
        {/* 2 · eight companies, fast */}
        {logos.map((l, i) => (
          <LogoTile key={l} at={118 + i * 6} x={1240 + (i % 4) * 200} y={820 + Math.floor(i / 4) * 200} src={`thumbs/logo_${l}.png`} rot={(i % 3) - 1} />
        ))}
        <Write at={170} x={1540} y={1240} text="بيان مشترك… 8 شركات" size={54} hi="8" />
        {/* 3 · the tweet, slide + marker */}
        <VoxPhoto at={208} x={1020} y={1450} src="thumbs/tweet_musk_dec3.png" w={700} rot={2} from="slide-left" zoom={false}>
          <Highlight at={240} x={270} y={44} w={112} h={30} />
        </VoxPhoto>
        {/* 4 · Peter Shor, circle */}
        <VoxPhoto at={308} x={1660} y={1560} src="thumbs/photo_peter_shor.jpg" w={360} rot={-4} bw credit="ICTP / Wikimedia" from="slide-right">
          <Circle at={338} x={160} y={20} w={190} h={210} />
        </VoxPhoto>
        <Write at={330} x={2060} y={1480} text="بيتر شور" size={64} />
        <Write at={342} x={2060} y={1570} text="1994" size={70} font={F.en} weight={800} color={C.orange} ltr />
      </div>
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', background: `radial-gradient(ellipse 55% 50% at 50% 50%, rgba(11,75,212,.22), transparent 70%)`}} />
    </AbsoluteFill>
  );
};
