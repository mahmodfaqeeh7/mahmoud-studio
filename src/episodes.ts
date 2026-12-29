// Registry of episodes Remotion can render. `npm run new-episode` adds entries between the markers.
import type {MusicPlan} from './components/MusicBed';
import type {Manifest} from './lib/manifest';
import type {ShortsFile} from './shorts/types';
// <episodes-imports>
import ep001 from '../episodes/episode-001-theranos/manifest.json';
import ep001Music from '../episodes/episode-001-theranos/music.json';
import ep001Shorts from '../episodes/episode-001-theranos/shorts.json';
import ep002 from '../episodes/episode-002-identity/manifest.json';
import ep002Music from '../episodes/episode-002-identity/music.json';
import ep002Shorts from '../episodes/episode-002-identity/shorts.json';
import ep003 from '../episodes/episode-003-attention/manifest.json';
import ep003Music from '../episodes/episode-003-attention/music.json';
import ep003Shorts from '../episodes/episode-003-attention/shorts.json';
import ep004 from '../episodes/episode-004-quantum-lock/manifest.json';
import ep004Music from '../episodes/episode-004-quantum-lock/music.json';
import ep004Shorts from '../episodes/episode-004-quantum-lock/shorts.json';
import ep005 from '../episodes/episode-005-the-hole/manifest.json';
import ep005Music from '../episodes/episode-005-the-hole/music.json';
import ep005Shorts from '../episodes/episode-005-the-hole/shorts.json';
import ep006 from '../episodes/episode-006-death-ward/manifest.json';
import ep006Music from '../episodes/episode-006-death-ward/music.json';
import ep006Shorts from '../episodes/episode-006-death-ward/shorts.json';
import ep007 from '../episodes/episode-007-capernaum/manifest.json';
import ep007Music from '../episodes/episode-007-capernaum/music.json';
import ep007Shorts from '../episodes/episode-007-capernaum/shorts.json';
import ep008 from '../episodes/episode-008-the-father/manifest.json';
import ep008Music from '../episodes/episode-008-the-father/music.json';
import ep008Shorts from '../episodes/episode-008-the-father/shorts.json';
import ep009 from '../episodes/episode-009-empty-page/manifest.json';
import ep009Music from '../episodes/episode-009-empty-page/music.json';
import ep009Shorts from '../episodes/episode-009-empty-page/shorts.json';
// </episodes-imports>

export type EpisodeEntry = {id: string; comp: string; manifest: Manifest; music: MusicPlan; shorts?: ShortsFile};

export const EPISODES: EpisodeEntry[] = [
  // <episodes-list>
  {id: 'episode-001-theranos', comp: 'Episode', manifest: ep001 as unknown as Manifest, music: ep001Music as MusicPlan, shorts: ep001Shorts as ShortsFile},
  {id: 'episode-002-identity', comp: 'E002', manifest: ep002 as unknown as Manifest, music: ep002Music as MusicPlan, shorts: ep002Shorts as ShortsFile},
  {id: 'episode-003-attention', comp: 'E003', manifest: ep003 as unknown as Manifest, music: ep003Music as MusicPlan, shorts: ep003Shorts as ShortsFile},
  {id: 'episode-004-quantum-lock', comp: 'E004', manifest: ep004 as unknown as Manifest, music: ep004Music as MusicPlan, shorts: ep004Shorts as ShortsFile},
  {id: 'episode-005-the-hole', comp: 'E005', manifest: ep005 as unknown as Manifest, music: ep005Music as MusicPlan, shorts: ep005Shorts as ShortsFile},
  {id: 'episode-006-death-ward', comp: 'E006', manifest: ep006 as unknown as Manifest, music: ep006Music as MusicPlan, shorts: ep006Shorts as ShortsFile},
  {id: 'episode-007-capernaum', comp: 'E007', manifest: ep007 as unknown as Manifest, music: ep007Music as MusicPlan, shorts: ep007Shorts as ShortsFile},
  {id: 'episode-008-the-father', comp: 'E008', manifest: ep008 as unknown as Manifest, music: ep008Music as MusicPlan, shorts: ep008Shorts as ShortsFile},
  {id: 'episode-009-empty-page', comp: 'E009', manifest: ep009 as unknown as Manifest, music: ep009Music as MusicPlan, shorts: ep009Shorts as ShortsFile},
  // </episodes-list>
];

/** Composition ids for an episode (episode 1 keeps its original short names). */
export const compIds = (comp: string) =>
  comp === 'Episode'
    ? {main: 'Episode', cold: 'ColdOpen', beat: 'Beat', short: (n: number) => `Short${n}`}
    : {main: comp, cold: `${comp}-ColdOpen`, beat: `${comp}-Beat`, short: (n: number) => `${comp}-Short${n}`};
