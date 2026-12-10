import {AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';

export type VideoSceneProps = {src: string; assetMs?: number; beatFrames?: number};

/**
 * A generated Veo clip, muted, with the brand vignette.
 * If the beat is longer than the clip, the clip is slowed down (to 60% at most) and then holds its last frame.
 */
export const VideoScene: React.FC<VideoSceneProps> = ({src, assetMs, beatFrames}) => {
  const {fps} = useVideoConfig();
  const clipFrames = assetMs ? Math.floor((assetMs / 1000) * fps) - 1 : undefined;
  const rate = clipFrames && beatFrames && beatFrames > clipFrames ? Math.max(0.6, clipFrames / beatFrames) : 1;
  const playFrames = clipFrames ? Math.floor(clipFrames / rate) : undefined;
  const video = <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
  return (
    <AbsoluteFill style={{background: '#070F26'}}>
      {playFrames && beatFrames && beatFrames > playFrames ? (
        <>
          <Sequence durationInFrames={playFrames}>{video}</Sequence>
          <Sequence from={playFrames}>
            <Freeze frame={playFrames - 1}>
              <OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </Freeze>
          </Sequence>
        </>
      ) : (
        video
      )}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 60%, rgba(7,15,38,.55))'}} />
    </AbsoluteFill>
  );
};
