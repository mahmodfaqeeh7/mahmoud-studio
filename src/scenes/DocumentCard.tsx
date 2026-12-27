import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Kinetic, useKinetic} from '../motion/Kinetic';
import {Backdrop} from '../components/Backdrop';
import {pop, staggerAt} from '../lib/anim';

export type DocumentCardProps = {header: string; lines: string[]; stamp?: string};

/** An official document slides in; lines get highlighted one by one; optional stamp slams at the end. */
export const DocumentCard: React.FC<DocumentCardProps> = ({header, lines, stamp}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const kin = useKinetic([header, ...lines], 10);
  const p = pop(f, 0, fps, 16);
  const stAt = durationInFrames - Math.min(60, Math.floor(durationInFrames * 0.3));
  const st = stamp ? pop(f, stAt, fps, 7) : 0;
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 1180, minHeight: 720, background: C.paper, borderRadius: 14, padding: '60px 80px', direction: 'rtl', position: 'relative',
          transform: `translateY(${(1 - p) * 500}px) rotate(${(1 - p) * -6 - 1.2}deg)`, boxShadow: '0 50px 120px rgba(0,0,0,.6)'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `4px solid ${C.night}`, paddingBottom: 18}}>
            <span style={{fontFamily: F.ar, fontWeight: 900, fontSize: 60, color: C.night}}><Kinetic text={header} at={kin?.[0]} /></span>
            <span style={{fontFamily: F.en, fontWeight: 800, fontSize: 26, color: C.mist, letterSpacing: 4}}>DOCUMENT</span>
          </div>
          {[0, 1].map((k) => <div key={k} style={{height: 14, width: `${80 - k * 25}%`, background: '#d9d4c9', borderRadius: 7, margin: '26px 0 0'}} />)}
          <div style={{marginTop: 40}}>
            {lines.map((t, i) => {
              const at = kin ? kin[i + 1][0] - 3 : staggerAt(i, lines.length, stamp ? stAt : durationInFrames, 16, 20);
              const s = pop(f, at, fps, 16);
              const neg = t.startsWith('✕');
              return (
                <div key={i} style={{position: 'relative', marginBottom: 26, fontFamily: F.ar, fontWeight: 700, fontSize: 50, color: C.night, opacity: kin ? 1 : 0.25 + s * 0.75}}>
                  <span style={{position: 'absolute', right: -14, left: `${100 - s * 100}%`, top: 8, bottom: 0, minWidth: 0,
                    background: neg ? 'rgba(255,122,0,.35)' : 'rgba(11,75,212,.22)', borderRadius: 6}} />
                  <span style={{position: 'relative'}}><Kinetic text={t} at={kin?.[i + 1]} /></span>
                </div>
              );
            })}
          </div>
          {stamp && (
            <div style={{position: 'absolute', left: 70, bottom: 60, border: `10px solid ${C.orange}`, color: C.orange, borderRadius: 18,
              padding: '0 40px 14px', fontFamily: F.ar, fontWeight: 900, fontSize: 110, opacity: st,
              transform: `scale(${2.2 - st * 1.2}) rotate(-12deg)`}}>{stamp}</div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
