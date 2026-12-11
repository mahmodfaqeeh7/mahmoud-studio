import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

export type AIChatProps = {prompts: string[]; answer: string; paste?: boolean};

const typed = (text: string, f: number, at: number, cps = 1.2) => text.slice(0, Math.max(0, Math.floor((f - at) * cps)));

/** A generic AI chat window (no brand): requests get typed, an answer streams in, then Ctrl+C / Ctrl+V. */
export const AIChat: React.FC<AIChatProps> = ({prompts, answer, paste = true}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const win = pop(f, 0, fps, 18);
  const slot = Math.max(18, (durationInFrames * 0.45) / prompts.length);
  const ansAt = 8 + slot * prompts.length;
  const keysAt = Math.min(durationInFrames - 40, ansAt + 40);
  const shake = f > keysAt + 10 && f < keysAt + 18 ? Math.sin(f * 3) * 6 : 0;
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 1300, height: 760, background: '#0B1638', borderRadius: 34, border: `2px solid ${C.navy}`,
          boxShadow: '0 40px 120px rgba(0,0,0,.55)', transform: `scale(${0.9 + win * 0.1}) translateX(${shake}px)`, opacity: win,
          overflow: 'hidden', direction: 'rtl', display: 'flex', flexDirection: 'column'}}>
          <div style={{height: 70, background: C.navy, display: 'flex', alignItems: 'center', gap: 14, padding: '0 30px', direction: 'ltr'}}>
            {['#3a4670', '#3a4670', '#3a4670'].map((c, i) => <span key={i} style={{width: 18, height: 18, borderRadius: 9, background: c}} />)}
            <span style={{fontFamily: F.en, fontWeight: 800, fontSize: 26, color: C.mist, marginLeft: 16}}>AI Chat</span>
          </div>
          <div style={{flex: 1, padding: 40, display: 'flex', flexDirection: 'column', gap: 22}}>
            {prompts.map((p, i) => {
              const at = 8 + i * slot;
              if (f < at) return null;
              return (
                <div key={i} style={{alignSelf: 'flex-start', background: C.cobalt, color: C.paper, fontFamily: F.ar, fontWeight: 700,
                  fontSize: 48, padding: '14px 34px', borderRadius: 28, opacity: pop(f, at, fps)}}>{typed(p, f, at, 0.9)}</div>
              );
            })}
            {f >= ansAt && (
              <div style={{alignSelf: 'flex-end', maxWidth: 900, background: '#16224a', color: C.paper, fontFamily: F.ar, fontWeight: 700,
                fontSize: 46, padding: '18px 34px', borderRadius: 28,
                outline: paste && f > keysAt ? `4px solid ${C.orange}` : 'none'}}>
                {typed(answer, f, ansAt, 1.6)}
                <span style={{opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: C.mist}}>▍</span>
              </div>
            )}
          </div>
        </div>
        {paste && f >= keysAt && (
          <div style={{position: 'absolute', bottom: 70, display: 'flex', gap: 30, direction: 'ltr'}}>
            {['Ctrl + C', 'Ctrl + V'].map((t, i) => {
              const s = pop(f, keysAt + i * 12, fps, 9);
              return (
                <div key={t} style={{fontFamily: F.en, fontWeight: 800, fontSize: 52, color: i ? C.night : C.paper,
                  background: i ? C.orange : C.navy, padding: '16px 40px', borderRadius: 18, boxShadow: `0 10px 0 ${i ? '#b35500' : '#060c22'}`,
                  transform: `scale(${s}) translateY(${interpolate(f, [keysAt + i * 12 + 8, keysAt + i * 12 + 12], [0, 8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}px)`}}>{t}</div>
              );
            })}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
