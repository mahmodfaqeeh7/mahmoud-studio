import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';

/** Small chapter label that slides in at the top-right when a new chapter starts. */
export const ChapterTag: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inn = spring({frame: f - 6, fps, config: {damping: 18}});
  const out = interpolate(f, [100, 115], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 56, right: 64, direction: 'rtl', opacity: Math.min(inn, out),
      transform: `translateX(${(1 - inn) * 60}px)`, display: 'flex', alignItems: 'center', gap: 14,
      background: 'rgba(7,15,38,.78)', padding: '6px 22px 10px', borderRadius: 10, borderRight: `6px solid ${C.orange}`}}>
      <span style={{fontFamily: F.ar, fontWeight: 700, fontSize: 30, color: C.paper}}>{text}</span>
    </div>
  );
};
