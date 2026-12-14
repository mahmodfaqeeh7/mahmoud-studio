// Which episode a script works on: --episode=<id>, else config/episodes.json "current".
import fs from 'node:fs';

export const episodesConfig = () => JSON.parse(fs.readFileSync('config/episodes.json', 'utf8'));
export function pickEpisode(argv = process.argv) {
  const cfg = episodesConfig();
  const id = argv.find((a) => a.startsWith('--episode='))?.split('=')[1] ?? cfg.current;
  const entry = cfg.episodes.find((e) => e.id === id);
  if (!entry) throw new Error(`Episode ${id} is not in config/episodes.json`);
  return entry;
}

// Per-episode output folder: out/ep<N> (e.g. out/ep3). Everything a run makes for that episode goes under it.
export const epOut = (ep) => ep.id.startsWith('solo-') ? `out/solo/${ep.id}` : `out/ep${Number(ep.id.match(/episode-(\d+)/)?.[1] ?? 0)}`;
