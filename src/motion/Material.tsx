// The printed-paper look for morphing shapes and text: worn ink inside the shape, a cut-paper shadow under it.
// The ink stays still (moving blotches would flicker); only the fine grain on top "boils" at 12 fps, like something made by hand. Files: tools/make_textures.py.
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';

const boil = (f: number) => { const k = Math.floor(f / 2.5) % 4; return [[0, 0], [213, 340], [451, 122], [98, 577]][k]; };
export const InkDefs: React.FC = () => {
  return <defs><pattern id="ink" patternUnits="userSpaceOnUse" width={768} height={768}><image href={staticFile('textures/ink.png')} width={768} height={768} /></pattern></defs>;
};
/** one body: shadow, colour, ink. `lift` = how far it floats above the page (more in flight). */
export const Ink: React.FC<{d: string; fill: string; lift?: number; seam?: number; texture?: number}> = ({d, fill, lift = 1, seam = 0, texture = 1}) => (
  <g fillRule="nonzero">
    <path d={d} transform={`translate(${7 * lift} ${11 * lift})`} fill="#030714" opacity={0.5} />
    <path d={d} fill={fill} stroke={fill} strokeWidth={seam} strokeLinejoin="round" />
    {texture > 0 && <path d={d} fill="url(#ink)" opacity={texture} />}
  </g>
);
/** film/print grain over the whole frame, so flat colour never looks like plain vector. Put it on top, outside the motion blur. */
export const Grain: React.FC<{amount?: number}> = ({amount = 0.32}) => {
  const [x, y] = boil(useCurrentFrame());
  return <AbsoluteFill style={{backgroundImage: `url(${staticFile('textures/grain.png')})`, backgroundPosition: `${x}px ${y}px`, mixBlendMode: 'overlay', opacity: amount, pointerEvents: 'none'}} />;
};
