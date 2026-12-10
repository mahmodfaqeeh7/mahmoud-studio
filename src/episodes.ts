// Registry of episodes Remotion can render. `npm run new-episode` adds entries between the markers.
import type {MusicPlan} from './components/MusicBed';
import type {Manifest} from './lib/manifest';
// <episodes-imports>
import ep001 from '../episodes/episode-001-theranos/manifest.json';
import ep001Music from '../episodes/episode-001-theranos/music.json';
// </episodes-imports>

export type EpisodeEntry = {id: string; comp: string; manifest: Manifest; music: MusicPlan};

export const EPISODES: EpisodeEntry[] = [
  // <episodes-list>
  {id: 'episode-001-theranos', comp: 'Episode', manifest: ep001 as unknown as Manifest, music: ep001Music as MusicPlan},
  // </episodes-list>
];

/** Composition ids for an episode (episode 1 keeps its original short names). */
export const compIds = (comp: string) =>
  comp === 'Episode' ? {main: 'Episode', cold: 'ColdOpen', beat: 'Beat'} : {main: comp, cold: `${comp}-ColdOpen`, beat: `${comp}-Beat`};
