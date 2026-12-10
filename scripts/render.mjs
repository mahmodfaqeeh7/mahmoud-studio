// Full render of an episode (voice + music + video mixed in one pass), then clears the patch flags.
// Usage: npm run render                 current episode (config/episodes.json)
//        npm run render -- --episode=episode-002-x
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pickEpisode} from './lib/episode.mjs';
import {npx} from './lib/audio.mjs';

const ep = pickEpisode();
const t0 = Date.now();
console.log(`🎬 Rendering ${ep.id} → ${ep.out}`);
const r = npx(['remotion', 'render', 'src/index.ts', ep.comp, ep.out]);
if (r.status !== 0) process.exit(r.status ?? 1);
const f = `episodes/${ep.id}/manifest.json`;
const m = JSON.parse(fs.readFileSync(f, 'utf8'));
delete m.needsFullRender;
m.pendingPatch = [];
fs.writeFileSync(f, JSON.stringify(m, null, 2) + '\n');
console.log(`\n✅ ${ep.out} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
