import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Kinetic, useKinetic} from '../motion/Kinetic';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

type Side = {who: string; role?: string; verdict: string; ok: boolean | null};
export type SplitVerdictProps = {left: Side; right: Side; question?: string};

/** Two sides of a story. `left` is read first, so it sits on the RIGHT (RTL). ok: true ✓ / false ✕ / null neutral. */
export const SplitVerdict: React.FC<SplitVerdictProps> = ({left, right, question}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const kin = useKinetic([left.who, left.verdict, right.who, right.verdict, question ?? ''], 12);
  const half = kin?.[2].length ? Math.max(24, kin[2][0] - 8) : Math.floor(durationInFrames * 0.35);
  const panel = (s: Side, at: number, side: 'r' | 'l') => {
    const kw = kin?.[side === 'r' ? 0 : 2], kv = kin?.[side === 'r' ? 1 : 3];
    const p = pop(f, at, fps, 16);
    const stamp = pop(f, kv?.length ? kv[kv.length - 1] + 8 : at + 22, fps, 8);
    const mark = s.ok === true ? '✓' : s.ok === false ? '✕' : '';
    const color = s.ok === false ? C.orange : C.cobalt;
    return (
      <div style={{position: 'absolute', top: question ? 90 : 220, [side === 'r' ? 'right' : 'left']: 120, width: 780, height: 600,
        background: C.navy, borderRadius: 28, border: `4px solid ${color}`, direction: 'rtl', padding: '50px 56px',
        opacity: p, transform: `translateY(${(1 - p) * 60}px)`, boxShadow: '0 30px 80px rgba(0,0,0,.45)'}}>
        <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 64, color: C.paper}}><Kinetic text={s.who} at={kw} /></div>
        {s.role && <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 34, color: C.mist, marginTop: 6}}>{s.role}</div>}
        <div style={{marginTop: 70, fontFamily: F.ar, fontWeight: 900, fontSize: 62, color: C.paper, lineHeight: 1.3,
          ...(kv ? {} : {transform: `scale(${0.9 + stamp * 0.1})`, transformOrigin: 'right center', opacity: stamp})}}>{kv ? <Kinetic text={s.verdict} at={kv} /> : <>{s.verdict ? `«${s.verdict}»` : ''}</>}</div>
        {mark && (
          <div style={{position: 'absolute', left: 50, bottom: 40, width: 130, height: 130, borderRadius: '50%', background: color,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 84,
            color: s.ok === false ? C.night : C.paper, transform: `scale(${stamp}) rotate(${(1 - stamp) * -30}deg)`}}>{mark}</div>
        )}
      </div>
    );
  };
  const q = pop(f, kin && question && kin[4].length ? kin[4][0] - 3 : durationInFrames - Math.min(70, Math.floor(durationInFrames * 0.35)), fps, 14);
  return (
    <AbsoluteFill>
      <Backdrop />
      {panel(left, 6, 'r')}
      {panel(right, half, 'l')}
      <div style={{position: 'absolute', left: 940, top: question ? 350 : 480, fontFamily: F.en, fontWeight: 800, fontSize: 56, color: C.mist,
        opacity: pop(f, half - 6, fps)}}>VS</div>
      {question && (
        <div style={{position: 'absolute', bottom: 215, width: '100%', textAlign: 'center', direction: 'rtl', opacity: q,
          transform: `scale(${0.8 + q * 0.2})`}}>
          <span style={{fontFamily: F.ar, fontWeight: 900, fontSize: 70, color: C.night, background: C.orange,
            padding: '0 30px 14px', borderRadius: 14}}><Kinetic text={question} at={kin?.[4]} /></span>
        </div>
      )}
    </AbsoluteFill>
  );
};
