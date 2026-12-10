import {useMemo} from 'react';
import {Audio, interpolate, Sequence, staticFile} from 'remotion';
import musicCfg from '../../config/music.json';
import {lineOffsets, Manifest, timeline, TRANSITION_FRAMES} from '../lib/manifest';

export type MusicPlan = {
  chapters: Record<string, string>;
  intro?: string;
  outro?: string;
  silence?: string[];
  volume?: {underVoice: number; inPauses: number};
};

type Cue = {file: string; ready?: boolean};
const CUES = musicCfg.cues as Record<string, Cue>;
const FADE = 30; // frames of fade at segment edges (also the crossfade between moods)
const DUCK_RAMP = 10; // frames to ramp between "under voice" and "in pauses"

/** Background music by chapter mood, silent where the plan says so, ducked under the narration. */
export const MusicBed: React.FC<{manifest: Manifest; plan: MusicPlan; outro: boolean}> = ({manifest, plan, outro}) => {
  const {segments, env} = useMemo(() => {
    const tl = timeline(manifest, outro);
    const total = tl.length ? tl[tl.length - 1].to : 0;
    const byId = Object.fromEntries(manifest.scenes.map((s) => [s.id, s]));
    const cueOf = (id: string) => {
      if (id === 'INTRO') return plan.intro ?? null;
      if (id === 'OUTRO') return plan.outro ?? null;
      if (plan.silence?.includes(id)) return null;
      const ch = byId[id]?.lines[0]?.id.split('-')[0];
      return (ch && plan.chapters[ch]) || null;
    };
    // merge consecutive sequences with the same mood
    const segs: {cue: string; from: number; to: number}[] = [];
    for (const x of tl) {
      const cue = cueOf(x.id);
      const last = segs[segs.length - 1];
      if (cue && last && last.cue === cue && x.from <= last.to) last.to = x.to;
      else if (cue) segs.push({cue, from: x.from, to: x.to});
    }
    // speech envelope (absolute frames)
    const speaking = new Uint8Array(total + 1);
    for (const x of tl) {
      const s = byId[x.id];
      if (!s) continue;
      const offs = lineOffsets(s);
      s.lines.forEach((l, i) => {
        if (!l.audio) return;
        const a = x.from + TRANSITION_FRAMES + Math.round((offs[i] / 1000) * manifest.fps);
        const b = a + Math.ceil((l.audio.durationMs / 1000) * manifest.fps);
        for (let f = Math.max(0, a); f < Math.min(total, b); f++) speaking[f] = 1;
      });
    }
    // distance to nearest speech frame → smooth duck
    const dist = new Float32Array(total + 1).fill(1e9);
    let last = -1e9;
    for (let f = 0; f <= total; f++) { if (speaking[f]) last = f; dist[f] = f - last; }
    last = 1e9;
    for (let f = total; f >= 0; f--) { if (speaking[f]) last = f; dist[f] = Math.min(dist[f], last - f); }
    const {underVoice, inPauses} = plan.volume ?? {underVoice: 0.22, inPauses: 0.5};
    const env = Array.from(dist, (d) => interpolate(d, [0, DUCK_RAMP], [underVoice, inPauses], {extrapolateRight: 'clamp'}));
    return {segments: segs.filter((s) => CUES[s.cue]?.ready), env};
  }, [manifest, plan, outro]);

  return (
    <>
      {segments.map((s, i) => {
        const start = s.from;
        const len = s.to - s.from + (i < segments.length - 1 ? FADE : 0);
        return (
          <Sequence key={`${s.cue}-${i}`} from={start} durationInFrames={len} layout="none">
            <Audio
              src={staticFile(CUES[s.cue].file)}
              loop
              volume={(f) => {
                const edge = Math.min(
                  interpolate(f, [0, FADE], [0, 1], {extrapolateRight: 'clamp'}),
                  interpolate(f, [len - FADE, len], [1, 0], {extrapolateLeft: 'clamp'}),
                );
                return (env[start + f] ?? 0) * edge;
              }}
            />
          </Sequence>
        );
      })}
    </>
  );
};
