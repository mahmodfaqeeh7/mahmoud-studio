import {AbsoluteFill, Img, random, staticFile} from 'remotion';
import {C, F} from './brand';

export type ThumbnailProps = {variant: 'A' | 'B' | 'C'};

/** YouTube thumbnails for episode 2 (1280×720). Left ~30% kept clear for logos the user adds himself. */
const Person: React.FC<{x: number; y: number; s: number; color: string; o?: number}> = ({x, y, s, color, o = 1}) => (
  <svg style={{position: 'absolute', left: x, top: y, opacity: o}} width={60 * s} height={120 * s} viewBox="0 0 60 120">
    <circle cx={30} cy={20} r={16} fill={color} />
    <path d="M6 120 V62 a24 24 0 0 1 48 0 V120 Z" fill={color} />
  </svg>
);

const Print: React.FC<{color: string; size: number; w?: number}> = ({color, size, w = 7}) => (
  <svg viewBox="0 0 400 540" width={size} height={size * 1.35}>
    {Array.from({length: 13}, (_, i) => {
      const rx = 40 + i * 17, ry = 56 + i * 21, gap = 0.18 + (i % 3) * 0.07;
      const a0 = -Math.PI / 2 + gap, a1 = Math.PI * 1.5 - gap;
      let d = '';
      for (let k = 0; k <= 40; k++) { const a = a0 + ((a1 - a0) * k) / 40; d += `${k ? 'L' : 'M'} ${200 + rx * Math.cos(a)} ${260 + ry * Math.sin(a)} `; }
      return <path key={i} d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
    })}
  </svg>
);

const Big: React.FC<{children: React.ReactNode; size?: number; color?: string; top: number}> = ({children, size = 190, color = C.paper, top}) => (
  <div style={{position: 'absolute', right: 50, top, direction: 'rtl', fontFamily: F.ar, fontWeight: 900, fontSize: size, lineHeight: 1.05,
    color, textShadow: '0 10px 0 rgba(0,0,0,.55), 0 0 40px rgba(0,0,0,.6)'}}>{children}</div>
);

export const Thumbnail: React.FC<ThumbnailProps> = ({variant}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 70% 40%, #12307f 0%, ${C.navy} 40%, ${C.night} 80%)`, overflow: 'hidden'}}>
    {variant === 'A' && (
      <>
        {Array.from({length: 4}, (_, r) => Array.from({length: 13}, (_, c) => {
          const s = 0.9 + r * 0.35, odd = r === 3 && c === 9;
          return <Person key={`${r}-${c}`} x={c * 100 - 40 + (r % 2) * 50 + random(`j${r}${c}`) * 10} y={250 + r * 70} s={s}
            color={odd ? C.orange : r === 3 ? '#4a5677' : '#2c3658'} />;
        }))}
        <Big top={40}>نسخة؟</Big>
      </>
    )}
    {variant === 'B' && (
      <>
        {[-1, 0, 1].flatMap((y) => [0, 1, 2, 3].map((x) => (
          <div key={`${x}${y}`} style={{position: 'absolute', left: 40 + x * 170, top: 200 + y * 230, opacity: 0.35}}>
            <Print color={C.mist} size={120} w={6} />
          </div>
        )))}
        <div style={{position: 'absolute', left: 300, top: 150, filter: 'drop-shadow(0 0 40px rgba(255,122,0,.7))'}}>
          <Print color={C.orange} size={300} w={9} />
        </div>
        <Big top={190} size={150}>وين<br />بصمتك؟</Big>
      </>
    )}
    {variant === 'C' && (
      <>
        <div style={{position: 'absolute', right: 60, top: 40, fontFamily: F.en, fontWeight: 800, fontSize: 250, color: C.orange, direction: 'ltr',
          textShadow: '0 12px 0 rgba(0,0,0,.5)'}}>0/18</div>
        <Big top={360} size={110}>دماغك على AI؟</Big>
      </>
    )}
    {variant !== 'B' && (
      <Img src={staticFile(`brand/poses/${variant === 'A' ? 'surprised-anime-avatar-with-open-palms' : 'thoughtful-anime-avatar-in-black-hoodie'}.png`)}
        style={{position: 'absolute', left: variant === 'A' ? 20 : 0, bottom: -20, height: variant === 'A' ? 560 : 520, filter: 'drop-shadow(0 10px 30px rgba(0,0,0,.6))'}} />
    )}
    <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 160px rgba(0,0,0,.7)'}} />
  </AbsoluteFill>
);
