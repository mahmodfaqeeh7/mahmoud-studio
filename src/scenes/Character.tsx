import {AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, Pose} from '../brand';
import {Kinetic, useKinetic} from '../motion/Kinetic';
import {Backdrop} from '../components/Backdrop';

export type CharacterProps = {pose: Pose; caption?: string; side?: 'left' | 'right'};

/** The host on screen with a speech panel. Gentle idle "breathing" so a still pose feels alive. */
export const Character: React.FC<CharacterProps> = ({pose, caption, side = 'right'}) => {
  const f = useCurrentFrame();
  const kin = useKinetic([caption ?? ''], 16);
  const {fps} = useVideoConfig();
  const enter = spring({frame: f, fps, config: {damping: 14}});
  const cap = spring({frame: f - 12, fps, config: {damping: 13}});
  const breathe = 1 + Math.sin(f / 14) * 0.006;
  const sway = Math.sin(f / 22) * 0.6;
  const onRight = side === 'right';
  return (
    <AbsoluteFill>
      <Backdrop />
      <Img src={staticFile(`brand/poses/${pose}.png`)} style={{
        position: 'absolute', bottom: 0, [onRight ? 'right' : 'left']: 120, height: 900,
        transform: `translateY(${(1 - enter) * 400}px) scale(${breathe}) rotate(${sway}deg)`, transformOrigin: 'bottom center',
      }} />
      {caption && (
        <div style={{position: 'absolute', top: 300, [onRight ? 'left' : 'right']: 160, maxWidth: 900, direction: 'rtl',
          background: C.night, border: `4px solid ${C.cobalt}`, borderRadius: 28, padding: '24px 48px 36px',
          fontFamily: F.ar, fontWeight: 900, fontSize: 96, color: C.paper, lineHeight: 1.25,
          transform: `scale(${cap})`, transformOrigin: onRight ? 'right center' : 'left center'}}>
          <Kinetic text={caption} at={kin?.[0]} />
        </div>
      )}
    </AbsoluteFill>
  );
};
