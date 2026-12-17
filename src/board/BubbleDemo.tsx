// Demo of the "bubble" reveal: (1) inside a board run, (2) on its own (cinematic background).
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../brand';
import {BoardSurface, camAt, Write} from './kit';
import {Bubble, BubbleImg} from './bubble';
import {LogoTile} from './vox';

export const BUBBLE_DEMO_FRAMES = 330;
const logos = ['amazon', 'apple', 'google', 'microsoft', 'openai', 'anthropic', 'cloudflare', 'oracle'];

export const BubbleDemo: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, [{at: 0, x: 960, y: 560}, {at: 95, x: 1750, y: 640}]);
  const part2 = f >= 165;
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      {!part2 && (
        <div style={{position: 'absolute', transformOrigin: '0 0', transform: `translate(960px, 540px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`}}>
          <BoardSurface />
          <Write at={0} x={960} y={250} text="تمان شركات… بنفس اليوم" size={70} hi="بنفس" />
          {logos.map((l, i) => (
            <Bubble key={l} at={14 + i * 5} x={420 + (i % 4) * 360} y={i < 4 ? 470 : 720} w={210} rot={(i % 3 - 1) * 4}
              sfx={i % 2 ? 'pop_hi' : 'pop'} vol={0.55} dots={i % 2 === 0}>
              <LogoTile at={-9999} x={105} y={105} src={`thumbs/logo_${l}.png`} size={210} />
            </Bubble>
          ))}
          <BubbleImg at={100} x={2180} y={700} w={600} rot={-3} src="thumbs/photo_nsa_hq.jpg" sfx="bubble" />
          <Bubble at={122} x={2380} y={400} w={300} rot={8} sfx="pop_hi" ring={false}>
            <div style={{background: C.orange, color: C.night, fontFamily: F.ar, fontWeight: 900, fontSize: 64, borderRadius: 60, padding: '14px 34px', textAlign: 'center', direction: 'rtl'}}>تحذير!</div>
          </Bubble>
        </div>
      )}
      {part2 && (
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${C.navy}, ${C.night} 75%)`}}>
          <BubbleImg at={172} x={960} y={520} w={430} src="thumbs/quantum_computer.png" card={false} sfx="bubble" vol={0.8} out={300} />
          <BubbleImg at={200} x={430} y={330} w={260} rot={-8} src="thumbs/logo_bitcoin.png" card={false} out={303} />
          <BubbleImg at={212} x={1500} y={340} w={420} rot={6} src="thumbs/tweet_musk_dec6.png" sfx="pop_hi" out={306} />
          <BubbleImg at={228} x={1480} y={800} w={380} rot={-4} src="thumbs/photo_peter_shor.jpg" round sfx="pop" out={309} />
          <Bubble at={246} x={400} y={800} w={520} sfx="click" ring={false} dots={false} out={312}>
            <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 130, color: C.orange, textAlign: 'center', textShadow: '8px 8px 0 #000'}}>4,000,000</div>
            <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 48, color: C.paper, textAlign: 'center', direction: 'rtl', marginTop: -10}}>كيوبت؟</div>
          </Bubble>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [158, 165, 172], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
    </AbsoluteFill>
  );
};
