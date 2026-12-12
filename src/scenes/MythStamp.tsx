import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

export type MythStampProps = {claim: string; big?: string; stamp?: string; source?: string};

/** A famous claim appears big… then gets stamped (e.g. «مش صحيح»). Used for myths and debunks. */
export const MythStamp: React.FC<MythStampProps> = ({claim, big, stamp = 'مش صحيح', source}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const stampAt = Math.min(durationInFrames * 0.55, durationInFrames - 30);
  const s = interpolate(f, [stampAt, stampAt + 8], [2.2, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
  const so = interpolate(f, [stampAt, stampAt + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const dim = interpolate(f, [stampAt, stampAt + 10], [1, 0.45], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Backdrop glow={0.3} />
      <AbsoluteFill dir="rtl" lang="ar" style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10, opacity: dim}}>
        {big && <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 260, color: C.paper, scale: String(0.85 + pop(f, 0, fps, 14) * 0.15), opacity: pop(f, 0, fps, 14)}}>{big}</div>}
        <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 64, color: C.paper, maxWidth: 1400, textAlign: 'center', opacity: pop(f, 8, fps, 14)}}>«{claim}»</div>
        {source && <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 36, color: C.mist, opacity: pop(f, 18, fps, 14)}}>{source}</div>}
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div dir="rtl" lang="ar" style={{fontFamily: F.ar, fontWeight: 900, fontSize: 150, color: C.orange, border: `14px solid ${C.orange}`, borderRadius: 26,
          padding: '0 60px', rotate: '-8deg', scale: String(s), opacity: so, textShadow: '0 8px 30px rgba(0,0,0,.5)', background: 'rgba(7,15,38,.55)'}}>{stamp}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
