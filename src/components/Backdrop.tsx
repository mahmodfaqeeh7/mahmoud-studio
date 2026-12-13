import React, {createContext, useContext} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

/** On the endless board the board draws the background, so scenes skip theirs. */
export const BackdropOff = createContext(false);
import {C} from '../brand';

/** Night-navy backdrop: slow cobalt glow drift + faint dot grid at the edges. */
export const Backdrop: React.FC<{glow?: number}> = ({glow = 0.45}) => {
  const f = useCurrentFrame();
  const off = useContext(BackdropOff);
  if (off) return null;
  const x = 50 + Math.sin(f / 90) * 6;
  const y = 50 + Math.cos(f / 110) * 5;
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #081232, ${C.night})`}}>
      <AbsoluteFill
        style={{background: `radial-gradient(ellipse 45% 40% at ${x}% ${y}%, rgba(11,75,212,${glow}), transparent 70%)`}}
      />
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(11,75,212,.32) 2px, transparent 2.4px)',
          backgroundSize: '22px 22px',
          backgroundPosition: `${interpolate(f, [0, 900], [0, 22])}px 0`,
          WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, transparent 45%, #000 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
