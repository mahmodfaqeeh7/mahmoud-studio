import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop, staggerAt} from '../lib/anim';

type Group = {n: number; label: string; tone: 'guilty' | 'clear' | 'hung'};
export type VerdictBoardProps = {date?: string; groups: Group[]};

const TONE = {
  guilty: {bg: C.orange, fg: C.night, mark: '✕'},
  clear: {bg: C.paper, fg: C.night, mark: '✓'},
  hung: {bg: 'transparent', fg: C.mist, mark: '?'},
};

/** Count tiles per verdict group, revealed group by group. */
export const VerdictBoard: React.FC<VerdictBoardProps> = ({date, groups}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill>
      <Backdrop />
      {date && <div style={{position: 'absolute', top: 80, width: '100%', textAlign: 'center', fontFamily: F.en, fontWeight: 800, fontSize: 56,
        color: C.mist, opacity: pop(f, 0, fps, 18)}}>{date}</div>}
      <div style={{position: 'absolute', top: 220, right: 160, left: 160, display: 'flex', flexDirection: 'column', gap: 60, direction: 'rtl'}}>
        {groups.map((g, gi) => {
          const at = staggerAt(gi, groups.length, durationInFrames, 14, 50);
          const lab = pop(f, at, fps, 16);
          const t = TONE[g.tone];
          return (
            <div key={gi} style={{display: 'flex', alignItems: 'center', gap: 40}}>
              <div style={{fontFamily: F.en, fontWeight: 800, fontSize: 120, width: 120, textAlign: 'center',
                color: g.tone === 'guilty' ? C.orange : C.paper, opacity: lab}}>{g.n}</div>
              <div style={{display: 'flex', gap: 16}}>
                {Array.from({length: g.n}, (_, i) => {
                  const s = pop(f, at + 4 + i * 4, fps, 10);
                  return (
                    <div key={i} style={{width: 96, height: 120, borderRadius: 14, background: t.bg, transform: `scale(${s})`,
                      border: g.tone === 'hung' ? `4px dashed ${C.mist}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: F.en, fontWeight: 800, fontSize: 56, color: t.fg}}>{t.mark}</div>
                  );
                })}
              </div>
              <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 46, color: C.paper, opacity: lab, transform: `translateX(${(1 - lab) * -30}px)`}}>{g.label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
