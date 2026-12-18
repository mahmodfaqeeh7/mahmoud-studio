// PixelFX sprite sheets (github.com/patch-gg/pixelfx, MIT) played inside Remotion, crisp (nearest-neighbour).
// Sheets live in public/pixelfx/<name>.png + .json (Aseprite-style; meta.pixelfx = fps, frames, frameSize, pivot, columns, loop).
import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

type Meta = {fps: number; frames: number; frameSize: [number, number]; pivot: [number, number]; columns: number; loop: boolean};
const metas: Record<string, Meta> = {};
const req = (name: string): Meta => {
  if (!metas[name]) metas[name] = require(`../../public/pixelfx/${name}.json`).meta.pixelfx;
  return metas[name];
};

/** at: start frame · x,y: where the effect's pivot (e.g. the feet) sits · scale: integer pixel size (6 → 6× crisp) */
export const PixelSprite: React.FC<{name: string; at: number; x: number; y: number; scale?: number; loop?: boolean; flip?: boolean; until?: number}> =
  ({name, at, x, y, scale = 6, loop, flip, until}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const m = req(name);
  const t = f - at;
  if (t < 0 || (until !== undefined && f >= until)) return null;
  let i = Math.floor((t / fps) * m.fps);
  if (loop ?? m.loop) i %= m.frames; else if (i >= m.frames) return null;
  const [w, h] = m.frameSize;
  const cx = (i % m.columns) * w, cy = Math.floor(i / m.columns) * h;
  return (
    <div style={{position: 'absolute', left: x - m.pivot[0] * scale, top: y - m.pivot[1] * scale, width: w * scale, height: h * scale, overflow: 'hidden',
      transform: flip ? 'scaleX(-1)' : undefined}}>
      <Img src={staticFile(`pixelfx/${name}.png`)} style={{position: 'absolute', left: -cx * scale, top: -cy * scale,
        width: m.columns * w * scale, imageRendering: 'pixelated'}} />
    </div>
  );
};
