import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, F} from './brand';

export type ThumbnailAIProps = {variant: 'A' | 'B'};

/** Episode 2 thumbnails: Flow background (exact tile positions in 1376×768) + the user's logos placed in the tiles + Arabic title. */
const Logo: React.FC<{kind: 'claude' | 'chatgpt'; cx: number; cy: number; size: number; glow: string}> = ({kind, cx, cy, size, glow}) => (
  <Img src={staticFile(kind === 'claude' ? 'thumbs/logo_claude.png' : 'thumbs/logo_chatgpt_white.png')}
    style={{position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, objectFit: 'contain',
      filter: `drop-shadow(0 0 18px ${glow}) drop-shadow(0 0 6px ${glow})`}} />
);

const Title: React.FC<{lines: [string, string]; top: number; size: number}> = ({lines, top, size}) => (
  <div style={{position: 'absolute', right: 46, top, direction: 'rtl', fontFamily: F.ar, fontWeight: 900, lineHeight: 1.02, textAlign: 'right'}}>
    {lines.map((l, i) => (
      <div key={i} style={{fontSize: i ? size * 1.18 : size, color: i ? C.orange : C.paper,
        textShadow: '0 8px 0 rgba(0,0,0,.6), 0 0 36px rgba(0,0,0,.8)'}}>{l}</div>
    ))}
  </div>
);

export const ThumbnailAI: React.FC<ThumbnailAIProps> = ({variant}) => (
  <AbsoluteFill style={{background: C.night}}>
    <Img src={staticFile(`thumbs/ep2_bg_${variant}.jpg`)} style={{width: 1376, height: 768}} />
    {variant === 'A' && (
      <>
        <Logo kind="claude" cx={161} cy={271} size={100} glow="rgba(255,122,0,.8)" />
        <Logo kind="chatgpt" cx={161} cy={499} size={86} glow="rgba(80,140,255,.9)" />
        <Title lines={['مين بيفكّر', 'عنك؟']} top={22} size={118} />
      </>
    )}
    {variant === 'B' && (
      <>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 260,
          background: `linear-gradient(180deg, ${C.night} 0%, ${C.night} 72%, rgba(7,15,38,0) 100%)`}} />
        <Logo kind="chatgpt" cx={233} cy={376} size={96} glow="rgba(80,140,255,.9)" />
        <Logo kind="claude" cx={457} cy={535} size={112} glow="rgba(255,122,0,.8)" />
        <div style={{position: 'absolute', right: 46, top: 18, direction: 'rtl', fontFamily: F.ar, fontWeight: 900, fontSize: 150,
          color: C.paper, textShadow: '0 8px 0 rgba(0,0,0,.6)'}}>وين <span style={{color: C.orange}}>بصمتك؟</span></div>
      </>
    )}
    <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 140px rgba(0,0,0,.55)'}} />
    <Img src={staticFile(`brand/poses/${variant === 'A' ? 'confident-cartoon-host-pointing-left' : 'thoughtful-anime-avatar-in-black-hoodie'}.png`)}
      style={{position: 'absolute', ...(variant === 'A' ? {right: -20} : {left: -40}), bottom: -30, height: variant === 'A' ? 470 : 340,
        filter: 'drop-shadow(0 0 2px rgba(255,255,255,.4)) drop-shadow(0 14px 30px rgba(0,0,0,.8))'}} />
  </AbsoluteFill>
);
