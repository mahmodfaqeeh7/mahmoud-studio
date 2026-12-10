import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop, staggerAt} from '../lib/anim';

export type NameWallProps = {title?: string; names: string[]; question?: string};

/** Blocks of credibility stacking into a tower; optional question cracks in at the end. */
export const NameWall: React.FC<NameWallProps> = ({title, names, question}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const n = names.length;
  const qAt = durationInFrames - Math.min(75, Math.floor(durationInFrames * 0.35));
  const q = question ? pop(f, qAt, fps, 10) : 0;
  const shake = question && f > qAt && f < qAt + 14 ? Math.sin(f * 3) * 6 : 0;
  return (
    <AbsoluteFill>
      <Backdrop />
      {title && <div style={{position: 'absolute', top: 80, width: '100%', textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 72,
        color: C.paper, opacity: pop(f, 0, fps, 18)}}>{title}</div>}
      <div style={{position: 'absolute', bottom: 60, left: 0, right: 0, display: 'flex', flexDirection: 'column-reverse', alignItems: 'center',
        gap: 16, transform: `translateX(${shake}px)`}}>
        {names.map((nm, i) => {
          const at = staggerAt(i, n + (question ? 1 : 0), durationInFrames, 12, 40);
          const s = pop(f, at, fps, 13);
          return (
            <div key={i} style={{width: 980 - i * 70, padding: '14px 0 22px', textAlign: 'center', borderRadius: 18,
              background: i % 2 ? C.navy : C.cobalt, border: `3px solid ${C.cobalt}`, direction: 'rtl',
              fontFamily: F.ar, fontWeight: 900, fontSize: 48, color: C.paper,
              transform: `translateY(${(1 - s) * -500}px)`, opacity: s, boxShadow: '0 14px 30px rgba(0,0,0,.4)'}}>{nm}</div>
          );
        })}
      </div>
      {question && (
        <div style={{position: 'absolute', top: 175, width: '100%', textAlign: 'center', opacity: q, transform: `scale(${0.6 + q * 0.4})`}}>
          <span style={{fontFamily: F.ar, fontWeight: 900, fontSize: 96, color: C.night, background: C.orange, padding: '0 40px 18px',
            borderRadius: 16, direction: 'rtl', display: 'inline-block'}}>{question}</span>
          <svg width={600} height={60} style={{display: 'block', margin: '4px auto 0', opacity: interpolate(q, [0, 1], [0, 0.9])}}>
            <path d="M300 0 L285 20 L320 32 L290 60" stroke={C.orange} strokeWidth={6} fill="none" />
          </svg>
        </div>
      )}
    </AbsoluteFill>
  );
};
