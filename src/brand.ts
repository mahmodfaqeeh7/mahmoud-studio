import type React from "react";
import brandJson from '../config/brand.json';

export const C = {
  night: brandJson.colors.night.hex,
  navy: brandJson.colors.navy.hex,
  cobalt: brandJson.colors.cobalt.hex,
  orange: brandJson.colors.orange.hex,
  paper: brandJson.colors.paper.hex,
  mist: brandJson.colors.mist.hex,
} as const;

export const F = {
  ar: 'Cairo, sans-serif',
  en: 'Inter, sans-serif',
} as const;

export const POSES = [
  'confident-cartoon-host-pointing-left',
  'expressive-cartoon-avatar-explaining-with-open-hands',
  'friendly-podcast-host-at-the-mic',
  'friendly-closed-smile-podcast-cartoon',
  'friendly-mascot-presenter-with-microphone',
  'skeptical-mascot-points-with-notebook',
  'thoughtful-half-digital-cartoon-man',
  'closed-mouth-talking-avatar-with-microphone',
  'focused-man-typing-at-his-laptop',
  'confident-anime-presenter-pointing-right',
  'friendly-waving-anime-avatar',
  'surprised-anime-avatar-with-open-palms',
  'thoughtful-anime-avatar-in-black-hoodie',
  'friendly-anime-podcast-host-cutout',
] as const;
export type Pose = (typeof POSES)[number];

/** Convert Western digits to Arabic-Indic for on-screen Arabic text. */
export const arDigits = (s: string | number) =>
  String(s).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/** Text with no Arabic letters (dates, codes, English titles) must stay LTR inside RTL layouts. */
export const ltrIfLatin = (t: string): React.CSSProperties =>
  /[\u0600-\u06FF]/.test(t) ? {} : {direction: 'ltr', unicodeBidi: 'isolate'};
