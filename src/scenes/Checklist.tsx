import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, Pose} from '../brand';
import {Kinetic, useKinetic} from '../motion/Kinetic';
import {Backdrop} from '../components/Backdrop';
import {pop, staggerAt} from '../lib/anim';

export type ChecklistProps = {title: string; items: string[]; pose?: Pose; checked?: boolean};

/** A recipe / evidence list. Items appear one by one and get ticked. `checked` = everything ticks fast (callback). */
export const Checklist: React.FC<ChecklistProps> = ({title, items, pose, checked = false}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const kin = useKinetic([title, ...items], 8);
  const head = pop(f, 0, fps, 18);
  const n = items.length;
  return (
    <AbsoluteFill>
      <Backdrop />
      {pose && (
        <Img src={staticFile(`brand/poses/${pose}.png`)} style={{position: 'absolute', left: 60, bottom: 0, height: 820,
          transform: `translateY(${(1 - pop(f, 4, fps)) * 300}px)`}} />
      )}
      <div style={{position: 'absolute', right: 150, top: 150, width: pose ? 1000 : 1300, direction: 'rtl'}}>
        <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 86, color: C.paper, opacity: head,
          transform: `translateY(${(1 - head) * -30}px)`, marginBottom: 34, display: 'flex', alignItems: 'center', gap: 22}}>
          <span style={{width: 14, height: 70, background: C.orange, borderRadius: 7}} />
          <span><Kinetic text={title} at={kin?.[0]} /></span>
        </div>
        {items.map((it, i) => {
          const at = kin ? kin[i + 1][0] - 5 : checked ? 10 + i * 7 : staggerAt(i, n, durationInFrames, 16);
          const s = pop(f, at, fps);
          const tick = pop(f, at + (checked ? 6 : 14), fps, 9);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 22, opacity: s,
              transform: `translateX(${(1 - s) * -80}px)`}}>
              <div style={{width: 64, height: 64, borderRadius: 14, border: `4px solid ${C.cobalt}`, flexShrink: 0,
                background: tick > 0.5 ? C.cobalt : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <span style={{fontFamily: F.en, fontWeight: 800, fontSize: 44, color: C.paper, transform: `scale(${tick})`}}>✓</span>
              </div>
              <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 54, color: C.paper}}><Kinetic text={it} at={kin?.[i + 1]} /></div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
