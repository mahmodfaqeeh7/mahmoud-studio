import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, ltrIfLatin} from '../brand';
import {Backdrop} from '../components/Backdrop';

export type ViewfinderProps = {title: string; caption?: string; mode?: 'rec' | 'edit'};

const tc = (f: number, fps: number) => {
  const s = Math.floor(f / fps);
  const p = (n: number) => String(n).padStart(2, '0');
  return `00:${p(Math.floor(s / 60))}:${p(s % 60)}:${p(f % fps)}`;
};

/** Camera viewfinder: REC dot, corner brackets, running timecode, typed title. `edit` mode shows clips being reordered. */
export const Viewfinder: React.FC<ViewfinderProps> = ({title, caption, mode = 'rec'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const typed = Math.floor(interpolate(f, [8, 8 + title.length * 1.6], [0, title.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const cap = spring({frame: f - (14 + title.length * 1.6), fps, config: {damping: 16}});
  const recOn = Math.floor(f / 15) % 2 === 0;
  const corner = (pos: React.CSSProperties, bt: string, bl: string) => (
    <div style={{position: 'absolute', width: 90, height: 90, ...pos, borderTop: bt, borderBottom: bt === 'none' ? `6px solid ${C.paper}` : 'none',
      borderLeft: bl, borderRight: bl === 'none' ? `6px solid ${C.paper}` : 'none', opacity: 0.85}} />
  );
  const line = `6px solid ${C.paper}`;
  const clips = [0, 1, 2, 3, 4];
  const shuffle = [3, 0, 4, 1, 2];
  const sp = spring({frame: f - 40, fps, config: {damping: 14}});
  return (
    <AbsoluteFill>
      <Backdrop glow={0.3} />
      {corner({top: 70, left: 90}, line, line)}
      {corner({top: 70, right: 90}, line, 'none')}
      {corner({bottom: 70, left: 90}, 'none', line)}
      {corner({bottom: 70, right: 90}, 'none', 'none')}
      <div style={{position: 'absolute', top: 100, left: 140, display: 'flex', alignItems: 'center', gap: 16, fontFamily: F.en, fontWeight: 800, fontSize: 40, color: C.paper}}>
        <div style={{width: 26, height: 26, borderRadius: '50%', background: C.orange, opacity: recOn ? 1 : 0.15}} />
        {mode === 'rec' ? 'REC' : 'EDIT'}
      </div>
      <div style={{position: 'absolute', top: 100, right: 140, fontFamily: F.en, fontWeight: 500, fontSize: 36, color: C.mist}}>{tc(f, fps)}</div>
      <div style={{position: 'absolute', bottom: 104, left: 140, fontFamily: F.en, fontWeight: 500, fontSize: 28, color: C.mist}}>4K · 24fps · ISO 800</div>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 26}}>
        <div style={{fontFamily: F.en, fontWeight: 800, fontSize: mode === 'rec' ? 104 : 150, color: C.paper, letterSpacing: -2, direction: 'ltr'}}>
          {title.slice(0, typed)}<span style={{color: C.orange, opacity: recOn ? 1 : 0}}>|</span>
        </div>
        {caption && (
          <div style={{direction: 'rtl', fontFamily: F.ar, fontWeight: 700, fontSize: 48, color: C.paper, opacity: cap,
            transform: `translateY(${(1 - cap) * 20}px)`, borderBottom: `5px solid ${C.orange}`, paddingBottom: 8, ...ltrIfLatin(caption)}}>{caption}</div>
        )}
        {mode === 'edit' && (
          <div style={{position: 'relative', width: 1200, height: 130, marginTop: 30}}>
            {clips.map((c) => {
              const x = interpolate(sp, [0, 1], [c * 240, shuffle.indexOf(c) * 240]);
              return (
                <div key={c} style={{position: 'absolute', left: x, top: 0, width: 220, height: 124, borderRadius: 10,
                  background: c === 3 ? C.orange : C.cobalt, opacity: c === 3 ? 1 : 0.55 + c * 0.08,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 40, color: C.night}}>
                  {c + 1}
                </div>
              );
            })}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
