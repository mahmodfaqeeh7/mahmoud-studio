import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

/** A phone with a feed.
 *  mode "pages": old web — scroll, then a «التالي» button (a pause to decide).
 *  mode "endless": infinite scroll — the feed never ends, the button is gone.
 *  mode "slot": each swipe is a slot-machine pull: most cards grey, sometimes an orange "win". */
export type PhoneFeedProps = {mode: 'pages' | 'endless' | 'slot'; caption?: string};

const Card: React.FC<{i: number; win?: boolean}> = ({i, win}) => (
  <div style={{height: 300, margin: '0 0 22px', borderRadius: 22, background: win ? C.orange : `hsl(225 ${30 + (i % 3) * 8}% ${16 + (i % 4) * 3}%)`,
    boxShadow: win ? '0 0 50px rgba(255,122,0,.7)' : 'none', display: 'flex', alignItems: 'flex-end', padding: 18}}>
    <div style={{width: '70%', height: 14, borderRadius: 7, background: win ? 'rgba(7,15,38,.5)' : '#2c3a68'}} />
  </div>
);

export const PhoneFeed: React.FC<PhoneFeedProps> = ({mode, caption}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const stopAt = mode === 'pages' ? durationInFrames * 0.45 : durationInFrames;
  const y = mode === 'slot'
    ? -Math.floor(f / 18) * 322 - interpolate(f % 18, [0, 10], [0, 322], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})
    : -interpolate(Math.min(f, stopAt), [0, durationInFrames], [0, mode === 'pages' ? 1400 : 3600]);
  const cards = Array.from({length: 40}, (_, i) => i);
  const btn = pop(f, stopAt, fps, 12);
  return (
    <AbsoluteFill>
      <Backdrop glow={0.3} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 400, height: 740, borderRadius: 54, marginTop: 40, border: '14px solid #1c2752', background: C.night, overflow: 'hidden', position: 'relative',
          boxShadow: '0 40px 120px rgba(0,0,0,.6)'}}>
          <div style={{position: 'absolute', inset: 22, top: 40, translate: `0 ${y}px`}}>
            {cards.map((i) => <Card key={i} i={i} win={mode === 'slot' && random(`w${i}`) > 0.78} />)}
            {mode === 'pages' && <div style={{height: 2000}} />}
          </div>
          {mode === 'pages' && (
            <div dir="rtl" lang="ar" style={{position: 'absolute', left: 60, right: 60, bottom: 60, height: 110, borderRadius: 55, background: C.orange,
              color: C.night, fontFamily: F.ar, fontWeight: 900, fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: btn, scale: String(0.8 + btn * 0.2)}}>التالي ←</div>
          )}
        </div>
      </AbsoluteFill>
      {caption && (
        <div dir="rtl" lang="ar" style={{position: 'absolute', top: 60, width: '100%', textAlign: 'center', fontFamily: F.ar, fontWeight: 900, fontSize: 60,
          color: C.paper, opacity: pop(f, 6, fps, 14), textShadow: '0 6px 24px rgba(0,0,0,.7)'}}>{caption}</div>
      )}
    </AbsoluteFill>
  );
};
