import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {BoardSurface, Write} from '../board/kit';
import {Circle, Highlight, LogoTile, VoxPhoto} from '../board/vox';

/** One real photo / screenshot on the board surface, Vox style, with optional marker/circle and a title beside it. */
export type VoxSceneProps = {
  src: string; w?: number; bw?: boolean; rot?: number; credit?: string; from?: 'drop' | 'slide-left' | 'slide-right';
  title?: string; sub?: string; subLatin?: boolean;
  highlight?: {x: number; y: number; w: number; h: number; at?: number};
  circle?: {x: number; y: number; w: number; h: number; at?: number};
};

export const VoxScene: React.FC<VoxSceneProps> = ({src, w = 900, bw, rot = -2, credit, from = 'drop', title, sub, subLatin, highlight, circle}) => {
  const side = Boolean(title);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0}}><BoardSurface /></div>
      <VoxPhoto at={14} x={side ? 780 : 960} y={540} src={src} w={w} rot={rot} bw={bw} credit={credit} from={from}>
        {highlight && <Highlight at={highlight.at ?? 40} {...highlight} />}
        {circle && <Circle at={circle.at ?? 44} {...circle} />}
      </VoxPhoto>
      {title && <Write at={26} x={1560} y={sub ? 470 : 540} text={title} size={70} />}
      {sub && <Write at={36} x={1560} y={570} text={sub} size={subLatin ? 54 : 46} font={subLatin ? F.en : undefined} weight={subLatin ? 800 : 700} color={subLatin ? C.orange : C.mist} ltr={subLatin} />}
    </AbsoluteFill>
  );
};

/** Logos popping onto the board one after another (cue frames from the voice), with a caption. */
export type LogoSceneProps = {logos: string[]; cues?: number[]; caption?: string; captionAt?: number; size?: number};

export const LogoScene: React.FC<LogoSceneProps> = ({logos, cues, caption, captionAt, size}) => {
  const n = logos.length;
  const cols = n > 4 ? 4 : n;
  const s = size ?? (n > 4 ? 200 : 260);
  const gap = s + 50;
  const rows = Math.ceil(n / cols);
  const top = 540 - ((rows - 1) * gap) / 2 - (caption ? 60 : 0);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0}}><BoardSurface /></div>
      {logos.map((l, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const inRow = Math.min(cols, n - r * cols);
        const x = 960 + (c - (inRow - 1) / 2) * gap * -1;   // RTL: first logo on the right
        return <LogoTile key={l + i} at={cues?.[i] ?? 14 + i * 6} x={x} y={top + r * gap} src={`thumbs/logo_${l}.png`} size={s} rot={((i * 7) % 5) - 2} />;
      })}
      {caption && <Write at={captionAt ?? (cues?.[n - 1] ?? 14 + n * 6) + 10} x={960} y={top + rows * gap - gap / 2 + 90} text={caption} size={60} />}
    </AbsoluteFill>
  );
};
