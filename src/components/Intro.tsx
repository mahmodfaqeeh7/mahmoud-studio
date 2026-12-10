import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from './Backdrop';
import {Swooshes} from './Swooshes';

/** 5s channel intro: swooshes draw in, avatar pops, "Mahmoud.exe" types like a terminal, محمود slides in. */
export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();

  const avatar = spring({frame: f - 12, fps, config: {damping: 12, stiffness: 120}});
  const word = 'Mahmoud';
  const typed = Math.floor(interpolate(f, [30, 54], [0, word.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const exe = spring({frame: f - 58, fps, config: {damping: 14}});
  const cursorOn = Math.floor(f / 8) % 2 === 0;
  const bar = interpolate(f, [62, 74], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const ar = spring({frame: f - 66, fps, config: {damping: 15}});
  const tag = interpolate(f, [84, 100], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const out = interpolate(f, [durationInFrames - 18, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoom = interpolate(f, [0, durationInFrames], [1, 1.04]);

  return (
    <AbsoluteFill style={{opacity: out}}>
      <Backdrop />
      <Swooshes start={0} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${zoom})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 48}}>
          <div style={{
            width: 230, height: 230, borderRadius: '50%', overflow: 'hidden', flexShrink: 0,
            transform: `scale(${avatar})`,
            boxShadow: `0 0 0 8px ${C.night}, 0 0 0 13px ${C.orange}, 0 26px 70px rgba(0,0,0,.6)`,
          }}>
            <Img src={staticFile('brand/avatar.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 28, color: C.paper}}>
              <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 104, letterSpacing: -2, width: 735, textAlign: 'left', direction: 'ltr', whiteSpace: 'nowrap'}}>
                {word.slice(0, typed)}
                <span style={{color: C.orange, display: 'inline-block', opacity: exe, transform: `translateY(${(1 - exe) * 30}px)`}}>
                  {typed >= word.length ? '.exe' : ''}
                </span>
                <span style={{color: C.orange, opacity: cursorOn ? 1 : 0}}>_</span>
              </div>
              <div style={{width: 8, height: 100 * bar, background: C.orange, borderRadius: 4}} />
              <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 116, lineHeight: 1, opacity: ar, transform: `translateX(${(1 - ar) * 60}px)`}}>
                محمود
              </div>
            </div>
            <div style={{direction: 'rtl', textAlign: 'right', fontFamily: F.ar, fontWeight: 700, fontSize: 44, color: C.paper, opacity: tag, transform: `translateY(${(1 - tag) * 16}px)`}}>
              قصص وأفكار بتخطر عالبال
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
