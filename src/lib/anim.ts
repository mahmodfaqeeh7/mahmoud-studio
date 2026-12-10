import {interpolate, spring} from 'remotion';

/** Frame at which item i of n should appear, spread across the usable part of a scene. */
export const staggerAt = (i: number, n: number, duration: number, start = 10, endPad = 45) =>
  start + ((Math.max(duration - endPad, start + 20) - start) * i) / Math.max(1, n);

export const pop = (frame: number, at: number, fps: number, damping = 14) => spring({frame: frame - at, fps, config: {damping}});

export const fadeIn = (frame: number, at: number, len = 12) =>
  interpolate(frame, [at, at + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
