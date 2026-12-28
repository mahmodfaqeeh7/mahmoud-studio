import type {Word} from '../components/Subtitles';

export type Visual =
  | {type: 'remotion'; component: string; props?: Record<string, unknown>}
  | {type: 'image'; asset: string | null; prompt?: string; props?: Record<string, unknown>; fallback?: {text: string; sub?: string}}
  | {type: 'veo'; asset: string | null; assetMs?: number; prompt?: string; props?: Record<string, unknown>; fallback?: {text: string; sub?: string}};

/** One narration line = one voice clip from ElevenLabs. */
export type Line = {
  id: string;
  text: string;
  /** path under public/, e.g. episodes/episode-001-theranos/audio/c0-1_v1.mp3 */
  audio: {file: string; durationMs: number} | null;
  /** word timings relative to the start of this line */
  words: Word[] | null;
  /** Shorts: skip the first part of the audio (ms) */
  trimStartMs?: number;
};

/** One beat = one visual, carrying one or more narration lines. */
export type Scene = {
  id: string;
  version: number;
  status: string;
  chapter?: string;
  lines: Line[];
  estSeconds: number;
  visual: Visual;
  transition?: 'fade' | 'slide' | 'none';
  history: unknown[];
};

export type Manifest = {
  id: string;
  title: string;
  titleEn?: string;
  status: string;
  fps: number;
  width: number;
  height: number;
  /** beat id after which the channel intro plays (cold open before it). Omit = intro first. */
  introAfter?: string;
  music: {file: string; volume: number} | null;
  script?: string;
  scenes: Scene[];
  shorts: unknown[];
  notes?: string;
  videoPriority?: string[];
  pendingPatch?: string[];
  needsFullRender?: boolean;
  /** Shorts and other cut-downs: no channel intro */
  noIntro?: boolean;
  /** on-screen text arrives word by word with the voice (src/motion/Kinetic.tsx) */
  kinetic?: boolean;
};

export const TRANSITION_FRAMES = 12;
export const INTRO_FRAMES = 150;
export const OUTRO_FRAMES = 240;
export const LINE_GAP_MS = 350; // pause between lines inside a beat
const TAIL_MS = 450; // breathing room at the end of a beat

/** Start offset (ms) of each line inside its beat. */
export const lineOffsets = (s: Scene) => {
  let t = 0;
  return s.lines.map((l) => {
    const start = t;
    t += (l.audio?.durationMs ?? 0) + LINE_GAP_MS;
    return start;
  });
};

const hasAllAudio = (s: Scene) => s.lines.length > 0 && s.lines.every((l) => l.audio);

export const sceneFrames = (s: Scene, fps: number) => {
  if (!hasAllAudio(s)) return Math.round(s.estSeconds * fps);
  const ms = s.lines.reduce((a, l) => a + (l.audio?.durationMs ?? 0), 0) + LINE_GAP_MS * (s.lines.length - 1) + TAIL_MS;
  return Math.ceil((ms / 1000) * fps) + TRANSITION_FRAMES;
};

/** Keep scenes up to and including `to` (for previews like the cold open). */
export const sliceManifest = (m: Manifest, to?: string): Manifest => {
  if (!to) return m;
  const i = m.scenes.findIndex((s) => s.id === to);
  return i < 0 ? m : {...m, scenes: m.scenes.slice(0, i + 1)};
};

/** Every sequence in the episode with its start frame (TransitionSeries overlaps each pair by TRANSITION_FRAMES). */
export const timeline = (m: Manifest, outro = true) => {
  const seq: {id: string; durationInFrames: number}[] = [];
  const intro = {id: 'INTRO', durationInFrames: INTRO_FRAMES};
  // same rule as Episode.tsx: a scene that carries the Intro replaces the separate one. Counting both made the music (and its silences) 138 frames late and left a dark tail.
  const introScene = m.scenes.some((s) => s.visual?.type === 'remotion' && s.visual.component === 'Intro');
  if (!m.introAfter && !m.noIntro && !introScene) seq.push(intro);
  for (const s of m.scenes) {
    seq.push({id: s.id, durationInFrames: sceneFrames(s, m.fps)});
    if (m.introAfter === s.id && !introScene) seq.push(intro);
  }
  if (outro) seq.push({id: 'OUTRO', durationInFrames: OUTRO_FRAMES});
  let t = 0;
  return seq.map((x, i) => {
    const from = i === 0 ? 0 : t - TRANSITION_FRAMES;
    t = from + x.durationInFrames;
    return {...x, from, to: t};
  });
};

export const episodeFrames = (m: Manifest, outro = true) => {
  const tl = timeline(m, outro);
  return tl.length ? tl[tl.length - 1].to : 0;
};
