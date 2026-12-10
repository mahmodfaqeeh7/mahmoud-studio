import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';

export type TimelineProps = {items: {year: string; label: string}[]; activeIndex?: number};

/** RTL timeline: the line draws right→left, each stop pops in; the last (or active) stop is orange. */
export const Timeline: React.FC<TimelineProps> = ({items, activeIndex}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const n = items.length;
  const span = Math.max(20, durationInFrames - 50);
  const draw = interpolate(f, [5, span], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const active = activeIndex ?? n - 1;
  const left = 180, right = 1740, y = 560;
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{position: 'absolute', top: y - 4, right: 1920 - right, height: 8, width: (right - left) * draw, background: C.mist, opacity: 0.5, borderRadius: 4}} />
      {items.map((it, i) => {
        const x = right - ((right - left) * i) / Math.max(1, n - 1);
        const at = 5 + (span - 5) * (i / Math.max(1, n - 1));
        const s = spring({frame: f - at, fps, config: {damping: 12}});
        const hot = i === active;
        const up = i % 2 === 0;
        return (
          <div key={i} style={{position: 'absolute', left: x - 150, width: 300, top: 0, height: 1080, pointerEvents: 'none'}}>
            <div style={{position: 'absolute', left: 150 - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%',
              background: hot ? C.orange : C.cobalt, boxShadow: `0 0 0 8px ${C.night}`, transform: `scale(${s})`}} />
            <div style={{position: 'absolute', width: 300, textAlign: 'center', top: up ? y - 210 : y + 60, opacity: s,
              transform: `translateY(${(1 - s) * (up ? 20 : -20)}px)`}}>
              <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 64, color: hot ? C.orange : C.paper}}>{it.year}</div>
              <div style={{direction: 'rtl', fontFamily: F.ar, fontWeight: 700, fontSize: 34, color: C.paper, lineHeight: 1.3}}>{it.label}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
