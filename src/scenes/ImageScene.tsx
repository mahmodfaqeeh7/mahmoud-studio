import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type ImageSceneProps = {src: string; direction?: 'in' | 'out' | 'left' | 'right'};

/** Ken Burns on a still, with a navy grade so any generated image sits inside the brand. */
export const ImageScene: React.FC<ImageSceneProps> = ({src, direction = 'in'}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(f, [0, durationInFrames], [0, 1]);
  const scale = direction === 'out' ? 1.14 - 0.1 * t : 1.04 + 0.1 * t;
  const x = direction === 'left' ? -40 * t : direction === 'right' ? 40 * t : 0;
  return (
    <AbsoluteFill style={{background: '#070F26', overflow: 'hidden'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale}) translateX(${x}px)`}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(7,15,38,.65), transparent 40%), radial-gradient(ellipse at center, transparent 55%, rgba(7,15,38,.6))'}} />
    </AbsoluteFill>
  );
};
