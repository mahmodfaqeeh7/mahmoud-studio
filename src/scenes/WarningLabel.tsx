import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

/** A health warning label (like on a cigarette pack) slaps onto an object: "pack" or "phone". */
export type WarningLabelProps = {object: 'pack' | 'phone'; text: string; year?: string};

export const WarningLabel: React.FC<WarningLabelProps> = ({object, text, year}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const at = Math.min(24, durationInFrames * 0.3);
  const slap = interpolate(f, [at, at + 7], [1.6, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.8))});
  const lo = interpolate(f, [at, at + 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const W = object === 'pack' ? 520 : 440, H = object === 'pack' ? 720 : 860;
  return (
    <AbsoluteFill>
      <Backdrop glow={0.3} />
      {year && <div style={{position: 'absolute', top: 60, left: 120, fontFamily: F.en, fontWeight: 800, fontSize: 120, color: C.mist, opacity: pop(f, 0, fps, 14)}}>{year}</div>}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: W, height: H, borderRadius: object === 'pack' ? 18 : 60, position: 'relative', opacity: pop(f, 0, fps, 14),
          background: object === 'pack' ? 'linear-gradient(160deg,#e9e2d4,#b9b0a0)' : C.night, border: object === 'phone' ? '14px solid #1c2752' : 'none',
          boxShadow: '0 40px 120px rgba(0,0,0,.6)'}}>
          {object === 'pack' && <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 170, background: '#8a1f12', borderRadius: '18px 18px 0 0'}} />}
          {object === 'phone' && Array.from({length: 4}, (_, i) => <div key={i} style={{margin: '28px 26px 0', height: 160, borderRadius: 20, background: '#16224a'}} />)}
          <div dir="rtl" lang="ar" style={{position: 'absolute', left: 24, right: 24, bottom: object === 'pack' ? 60 : 140, background: '#fff', border: '10px solid #000',
            padding: '22px 26px', fontFamily: F.ar, fontWeight: 900, fontSize: 44, lineHeight: 1.35, color: '#000', textAlign: 'center',
            scale: String(slap), opacity: lo, rotate: object === 'phone' ? '-3deg' : '0deg'}}>
            <div style={{fontSize: 34, color: '#8a1f12'}}>تحذير</div>{text}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
