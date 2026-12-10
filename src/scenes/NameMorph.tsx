import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

export type NameMorphProps = {from: string; to: string; year?: string};

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*';
const rnd = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

/** One company name scrambles into another, like a terminal decoding. */
export const NameMorph: React.FC<NameMorphProps> = ({from, to, year}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const start = Math.floor(durationInFrames * 0.35), end = Math.floor(durationInFrames * 0.65);
  const p = interpolate(f, [start, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const len = Math.round(interpolate(p, [0, 1], [from.length, to.length]));
  const settled = Math.floor(p * to.length);
  const text = p === 0 ? from : Array.from({length: len}, (_, i) =>
    i < settled ? to[i] : from[i] === ' ' && p < 0.3 ? ' ' : GLYPHS[Math.floor(rnd(i * 31 + Math.floor(f / 2)) * GLYPHS.length)]).join('');
  const done = p >= 1;
  const y = pop(f, 4, fps, 18);
  const glow = done ? pop(f, end, fps, 10) : 0;
  return (
    <AbsoluteFill>
      <Backdrop glow={0.4 + glow * 0.2} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 30}}>
        {year && <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 54, color: C.mist, opacity: y}}>{year}</div>}
        <div style={{fontFamily: F.en, fontWeight: 800, fontSize: done ? 190 : 150, letterSpacing: done ? -4 : 4,
          color: done ? C.orange : C.paper, direction: 'ltr', whiteSpace: 'pre', transform: `scale(${1 + glow * 0.04})`}}>{text}</div>
        <div style={{width: interpolate(p, [0, 1], [0, 700]), height: 8, background: C.cobalt, borderRadius: 4}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
