import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, F} from '../brand';

/** A Quran verse shown in full, quiet and still: no stamps, no pops, no motion on the letters, no music (list the beat in music.json silence).
 *  The voice never recites it; it says the meaning. Text must be copied from a checked mushaf source, never typed. */
export const VerseCard: React.FC<{text: string; surah: string}> = ({text, surah}) => {
  const f = useCurrentFrame();
  const o = (a: number) => interpolate(f, [a, a + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #14264f, ${C.night} 80%)`, alignItems: 'center', justifyContent: 'center', direction: 'rtl', paddingBottom: 110}}>
      <div style={{width: 1500, textAlign: 'center', fontFamily: '"Amiri Quran", serif', fontSize: 86, lineHeight: 2.15, color: C.paper, opacity: o(6)}}>﴿{text}﴾</div>
      <div style={{width: 260 * o(24), height: 4, borderRadius: 2, background: C.orange, marginTop: 56}} />
      <div style={{fontFamily: F.ar, fontWeight: 700, fontSize: 40, color: C.mist, marginTop: 24, opacity: o(28)}}>{surah}</div>
    </AbsoluteFill>
  );
};
