import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, Pose} from '../brand';

export type LowerThirdProps = {title: string; badge?: string; pose?: Pose; withCharacter?: boolean};

/** Transparent overlay: name plate + optional character, slides in from the right (RTL), out at the end. */
export const LowerThird: React.FC<LowerThirdProps> = ({
  title, badge, pose = 'friendly-mascot-presenter-with-microphone', withCharacter = true,
}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const inn = spring({frame: f, fps, config: {damping: 16}});
  const outp = spring({frame: f - (durationInFrames - 15), fps, config: {damping: 20}});
  const x = (1 - inn) * 700 + outp * 700;
  const sub = spring({frame: f - 8, fps, config: {damping: 16}});

  return (
    <AbsoluteFill>
      {withCharacter && (
        <Img src={staticFile(`brand/poses/${pose}.png`)}
          style={{position: 'absolute', right: 40, bottom: 0, height: 520, transform: `translateX(${x}px)`}} />
      )}
      <div style={{position: 'absolute', right: withCharacter ? 560 : 80, bottom: 110, direction: 'rtl',
        display: 'flex', flexDirection: 'column', alignItems: 'flex-start', transform: `translateX(${x}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20, background: C.night, padding: '6px 34px 14px',
          borderRadius: '12px 12px 0 12px', borderRight: `10px solid ${C.orange}`}}>
          <span style={{fontFamily: F.ar, fontWeight: 900, fontSize: 72, color: C.paper, lineHeight: 1.2}}>محمود</span>
          <span style={{fontFamily: F.en, fontWeight: 800, fontSize: 36, color: C.mist, direction: 'ltr'}}>
            Mahmoud<span style={{color: C.orange}}>.exe</span>
          </span>
        </div>
        <div style={{background: C.cobalt, color: C.paper, fontFamily: F.ar, fontWeight: 700, fontSize: 34,
          padding: '4px 30px 10px', borderRadius: '0 0 12px 12px', opacity: sub}}>
          {title}
        </div>
        {badge && (
          <div style={{background: C.orange, color: C.night, fontFamily: F.ar, fontWeight: 900, fontSize: 30,
            padding: '2px 24px 6px', marginTop: 14, borderRadius: 8, opacity: sub}}>
            {badge}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
