import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C, F, ltrIfLatin} from '../brand';
import {Backdrop} from '../components/Backdrop';
import {pop} from '../lib/anim';

export type HeadlineProps = {date: string; headline: string; kicker?: string};

/** A generic (unbranded) newspaper front page spins in, then the camera pushes into the headline. */
export const Headline: React.FC<HeadlineProps> = ({date, headline, kicker}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const spin = interpolate(f, [0, 26], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const push = interpolate(f, [26, durationInFrames], [1, 1.18], {extrapolateLeft: 'clamp'});
  const k = pop(f, 30, fps, 12);
  const col = (w: string, k2: number) => <div key={k2} style={{height: 12, width: w, background: '#cfc9bd', borderRadius: 6, marginBottom: 14}} />;
  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 1300, height: 860, background: C.paper, padding: '40px 60px', direction: 'rtl', boxShadow: '0 60px 140px rgba(0,0,0,.6)',
          transform: `scale(${spin * push}) rotate(${(1 - spin) * 540}deg)`}}>
          <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: `6px double ${C.night}`, paddingBottom: 10,
            fontFamily: F.en, fontWeight: 800, fontSize: 28, color: C.night}}>
            <span style={ltrIfLatin(date)}>{date}</span><span style={{letterSpacing: 6}}>THE DAILY RECORD</span>
          </div>
          {kicker && (
            <div style={{marginTop: 30, display: 'inline-block', background: C.orange, color: C.night, fontFamily: F.ar, fontWeight: 900,
              fontSize: 40, padding: '0 22px 8px', borderRadius: 8, transform: `scale(${k})`, transformOrigin: 'right center'}}>{kicker}</div>
          )}
          <div style={{fontFamily: F.ar, fontWeight: 900, fontSize: 96, color: C.night, lineHeight: 1.2, marginTop: 20}}>{headline}</div>
          <div style={{display: 'flex', gap: 40, marginTop: 40}}>
            {[0, 1, 2].map((c) => <div key={c} style={{flex: 1}}>{['100%', '92%', '97%', '85%', '99%', '70%', '95%'].map(col)}</div>)}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
