import {evolvePath} from '@remotion/paths';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C} from '../brand';

const P = {
  topBlue: 'M-50 250 C 380 135, 680 315, 1015 195 S 1650 90, 1990 225',
  topOrange: 'M-50 300 C 450 195, 750 352, 1125 248 S 1725 150, 1990 285',
  botBlue: 'M-50 840 C 375 945, 750 765, 1088 878 S 1650 983, 1990 833',
  botOrange: 'M-50 788 C 450 893, 788 735, 1125 833 S 1688 930, 1990 780',
};

/** The banner's cobalt/orange swooshes, drawn in from `start`. 1920x1080 space. */
export const Swooshes: React.FC<{start?: number; duration?: number; opacity?: number}> = ({
  start = 0,
  duration = 28,
  opacity = 1,
}) => {
  const f = useCurrentFrame();
  const p = (delay: number) =>
    interpolate(f, [start + delay, start + delay + duration], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
  const line = (d: string, color: string, w: number, o: number, delay: number) => {
    const ev = evolvePath(p(delay), d);
    return (
      <path d={d} stroke={color} strokeWidth={w} fill="none" opacity={o} strokeLinecap="round"
        strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
    );
  };
  return (
    <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, opacity}}>
      {line(P.topBlue, C.cobalt, 52, 0.55, 0)}
      {line(P.topOrange, C.orange, 10, 0.9, 6)}
      {line(P.botBlue, C.cobalt, 52, 0.55, 3)}
      {line(P.botOrange, C.orange, 10, 0.9, 9)}
    </svg>
  );
};
