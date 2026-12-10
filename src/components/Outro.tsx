import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from './Backdrop';

export type OutroProps = {nextTitle?: string};

/** 8s end screen. Left half stays clear for YouTube end-screen elements (video + subscribe). */
export const Outro: React.FC<OutroProps> = ({nextTitle = 'الحلقة الجاية… قريباً'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pose = spring({frame: f - 4, fps, config: {damping: 14}});
  const l1 = spring({frame: f - 14, fps, config: {damping: 16}});
  const btn = spring({frame: f - 30, fps, config: {damping: 10}});
  const pressed = f > 60 && f < 70;
  const subscribed = f >= 66;
  const l3 = spring({frame: f - 76, fps, config: {damping: 16}});

  return (
    <AbsoluteFill>
      <Backdrop glow={0.35} />
      <Img src={staticFile('brand/poses/friendly-waving-anime-avatar.png')}
        style={{position: 'absolute', right: 30, bottom: 0, height: 620, transform: `translateY(${(1 - pose) * 300}px)`}} />
      <div style={{position: 'absolute', right: 960, top: 300, direction: 'rtl', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 28}}>
        <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 84, color: C.paper, opacity: l1, transform: `translateX(${(1 - l1) * -40}px)`}}>
          شو رأيك؟
        </div>
        <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 40, color: C.mist, opacity: l1}}>
          اكتبلي بالتعليقات… بقرأ كل تعليق
        </div>
        <div style={{
          marginTop: 10, transform: `scale(${btn * (pressed ? 0.92 : 1)})`,
          background: subscribed ? C.navy : C.orange, color: subscribed ? C.paper : C.night,
          fontFamily: F.ar, fontWeight: 900, fontSize: 46, padding: '8px 44px 16px', borderRadius: 14,
          boxShadow: subscribed ? `inset 0 0 0 3px ${C.mist}` : '0 8px 0 #b35500',
        }}>
          {subscribed ? '✓ مشترك' : 'اشترك'}
        </div>
        <div style={{marginTop: 26, opacity: l3, fontFamily: F.ar, fontWeight: 700, fontSize: 34, color: C.paper,
          borderRight: `8px solid ${C.orange}`, paddingRight: 18}}>
          {nextTitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};
