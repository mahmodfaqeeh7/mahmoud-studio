import type {Word} from '../components/Subtitles';

/** One line in a Short: either an existing episode line (id) or a new hook line (text, voiced by voice-shorts). */
export type ShortLine =
  | {id: string; fromWord?: number; /** replace the episode visual (e.g. film clips are never used in Shorts) */ visual?: {component: string; props?: Record<string, unknown>}}
  | {hook: string; text: string; audio?: {file: string; durationMs: number} | null; words?: Word[] | null; visual?: {component: string; props?: Record<string, unknown>}};

export type ShortDef = {
  n: number;
  title: string;
  /** big on-screen hook at the top */
  hookTitle: string;
  hookHighlight?: string;
  music: string;
  lines: ShortLine[];
  youtube?: {title: string; description: string};
};

export type ShortsFile = {episode: string; cta: string; shorts: ShortDef[]};
